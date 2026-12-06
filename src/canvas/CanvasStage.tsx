import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BoardSvg } from '../components/board/BoardSvg';
import { COMPONENT_MAP } from '../components/wireframe/registry';
import { getDesktop, imageFromFile, openExternal } from '../lib/desktop';
import { pointInElement } from '../lib/geometry';
import { decodeClipboard, encodeClipboard } from '../lib/clipboard';
import {
  createSymbol,
  findElementAt,
  getRootElements,
  marqueeSelection,
  positionElementsFrom,
  scaleElements,
  selectionBounds
} from '../lib/operations';
import { computeSnap, type SnapGuide } from '../lib/snapping';
import { useEditorStore } from '../stores/editor';
import { usePointerStore, useUiStore } from '../stores/ui';
import type { Board, ElementType, Point, Rect, WFElement } from '../types';
import { TextEditorOverlay } from './TextEditorOverlay';
import { PrototypeBar } from './PrototypeBar';

type Handle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

const HANDLES: { key: Handle; x: number; y: number; cursor: string }[] = [
  { key: 'nw', x: 0, y: 0, cursor: 'nwse-resize' },
  { key: 'n', x: 0.5, y: 0, cursor: 'ns-resize' },
  { key: 'ne', x: 1, y: 0, cursor: 'nesw-resize' },
  { key: 'e', x: 1, y: 0.5, cursor: 'ew-resize' },
  { key: 'se', x: 1, y: 1, cursor: 'nwse-resize' },
  { key: 's', x: 0.5, y: 1, cursor: 'ns-resize' },
  { key: 'sw', x: 0, y: 1, cursor: 'nesw-resize' },
  { key: 'w', x: 0, y: 0.5, cursor: 'ew-resize' }
];

type DragState =
  | { kind: 'pan'; startClient: Point; startPan: Point }
  | { kind: 'move'; start: Point; before: Board; ids: string[]; bounds: Rect; moved: boolean }
  | { kind: 'resize'; start: Point; before: Board; ids: string[]; bounds: Rect; handle: Handle; moved: boolean }
  | { kind: 'marquee'; start: Point; additive: boolean }
  | { kind: 'create'; start: Point; tool: string };

function cursorForHandle(handle: Handle): string {
  return HANDLES.find((item) => item.key === handle)?.cursor ?? 'default';
}

function normalizeRect(a: Point, b: Point): Rect {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(a.x - b.x),
    h: Math.abs(a.y - b.y)
  };
}

function deepElementAt(board: Board, point: Point): WFElement | null {
  const hit = findElementAt(board, point.x, point.y);
  if (!hit) return null;
  if (hit.type === 'group') {
    const children = Array.isArray(hit.props.childIds) ? hit.props.childIds : [];
    const map = new Map(board.elements.map((element) => [element.id, element]));
    for (let i = children.length - 1; i >= 0; i -= 1) {
      const child = map.get(children[i]);
      if (child && !child.hidden && pointInElement(point, child)) {
        return child.type === 'group' ? deepElementAt(board, point) ?? child : child;
      }
    }
  }
  return hit;
}

export function CanvasStage() {
  const project = useEditorStore((state) => state.project);
  const boardId = useEditorStore((state) => state.boardId);
  const selection = useEditorStore((state) => state.selection);
  const tool = useEditorStore((state) => state.tool);
  const editingId = useEditorStore((state) => state.editingId);
  const prototypeActive = useEditorStore((state) => state.prototypeActive);
  const zoom = useUiStore((state) => state.zoom);
  const pan = useUiStore((state) => state.pan);
  const fitToken = useUiStore((state) => state.fitToken);
  const grid = useUiStore((state) => state.grid);

  const board = project.boards.find((item) => item.id === boardId) ?? null;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [guideLines, setGuideLines] = useState<SnapGuide[]>([]);
  const [marquee, setMarquee] = useState<Rect | null>(null);
  const [preview, setPreview] = useState<Rect | null>(null);
  const [spaceDown, setSpaceDown] = useState(false);
  const [panning, setPanning] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number; element: WFElement | null } | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const lastFitKey = useRef('');

  const selectedElements = useMemo(
    () => board?.elements.filter((element) => selection.includes(element.id)) ?? [],
    [board, selection]
  );
  const bounds = useMemo(() => (board ? selectionBounds(board, selection) : null), [board, selection]);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(node);
    setSize({ width: node.clientWidth, height: node.clientHeight });
    return () => observer.disconnect();
  }, []);

  const fitBoard = useCallback(() => {
    if (!board) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height) return;
    const padding = 72;
    const scale = Math.min(
      1.5,
      Math.max(0.1, Math.min((width - padding * 2) / board.width, (height - padding * 2) / board.height))
    );
    useUiStore.getState().setZoom(scale);
    useUiStore.getState().setPan({ x: 0, y: 0 });
  }, [board]);

  useEffect(() => {
    if (!board || !size.width) return;
    const key = `${fitToken}:${board.id}:${Math.round(size.width)}:${Math.round(size.height)}`;
    if (lastFitKey.current === key) return;
    lastFitKey.current = key;
    fitBoard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitToken, board?.id, size.width, size.height]);

  const toBoard = useCallback(
    (clientX: number, clientY: number): Point => {
      const viewport = viewportRef.current;
      if (!viewport || !board) return { x: 0, y: 0 };
      const rect = viewport.getBoundingClientRect();
      const ui = useUiStore.getState();
      const left = rect.left + rect.width / 2 + ui.pan.x - (board.width * ui.zoom) / 2;
      const top = rect.top + rect.height / 2 + ui.pan.y - (board.height * ui.zoom) / 2;
      return { x: (clientX - left) / ui.zoom, y: (clientY - top) / ui.zoom };
    },
    [board]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      event.preventDefault();
      setSpaceDown(true);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') setSpaceDown(false);
    };
    const onBlur = () => setSpaceDown(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheel = (event: WheelEvent) => {
      const activeBoard = useEditorStore.getState().project.boards.find(
        (item) => item.id === useEditorStore.getState().boardId
      );
      if (!activeBoard) return;
      event.preventDefault();
      const ui = useUiStore.getState();
      if (event.ctrlKey || event.metaKey) {
        const rect = viewport.getBoundingClientRect();
        const localX = event.clientX - rect.left;
        const localY = event.clientY - rect.top;
        const boardX = (localX - rect.width / 2 - ui.pan.x + (activeBoard.width * ui.zoom) / 2) / ui.zoom;
        const boardY = (localY - rect.height / 2 - ui.pan.y + (activeBoard.height * ui.zoom) / 2) / ui.zoom;
        const factor = Math.exp(-event.deltaY * 0.0016);
        const nextZoom = Math.min(4, Math.max(0.1, ui.zoom * factor));
        ui.setZoom(nextZoom);
        useUiStore.getState().setPan({
          x: localX - rect.width / 2 + (activeBoard.width * nextZoom) / 2 - boardX * nextZoom,
          y: localY - rect.height / 2 + (activeBoard.height * nextZoom) / 2 - boardY * nextZoom
        });
        return;
      }
      ui.panBy(-event.deltaX, -event.deltaY);
    };
    viewport.addEventListener('wheel', onWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener('pointerdown', close);
    window.addEventListener('blur', close);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('blur', close);
    };
  }, [menu]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (useEditorStore.getState().prototypeActive) {
        useEditorStore.getState().stopPrototype();
        return;
      }
      setMenu(null);
      dragRef.current = null;
      setPanning(false);
      setMarquee(null);
      setPreview(null);
      setGuideLines([]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const othersForSnap = useCallback(
    (current: Board, excluded: string[]) => {
      const excludedSet = new Set(excluded);
      return getRootElements(current)
        .filter((element) => !element.hidden && !excludedSet.has(element.id))
        .map((element) => ({ x: element.x, y: element.y, w: element.w, h: element.h }));
    },
    []
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button === 2) return;
      if (prototypeActive || !board) return;
      if (useEditorStore.getState().editingId) {
        useEditorStore.getState().endEdit();
        useEditorStore.getState().setEditing(null);
      }
      setMenu(null);
      const point = toBoard(event.clientX, event.clientY);
      usePointerStore.getState().setPointer(Math.round(point.x), Math.round(point.y), true);
      const viewport = viewportRef.current;
      if (viewport) {
        try {
          viewport.setPointerCapture(event.pointerId);
        } catch {
          /* ignore */
        }
      }

      if (event.button === 1 || spaceDown || tool === 'hand') {
        event.preventDefault();
        dragRef.current = {
          kind: 'pan',
          startClient: { x: event.clientX, y: event.clientY },
          startPan: { ...useUiStore.getState().pan }
        };
        setPanning(true);
        return;
      }

      if (tool === 'rectangle' || tool === 'ellipse' || tool === 'line' || tool === 'arrow' || tool === 'text') {
        dragRef.current = { kind: 'create', start: point, tool };
        setPreview({ x: point.x, y: point.y, w: 0, h: 0 });
        return;
      }

      const hit = findElementAt(board, point.x, point.y);
      if (!hit) {
        if (!event.shiftKey) useEditorStore.getState().clearSelection();
        dragRef.current = { kind: 'marquee', start: point, additive: event.shiftKey };
        setMarquee({ x: point.x, y: point.y, w: 0, h: 0 });
        return;
      }

      if (event.shiftKey) {
        useEditorStore.getState().setSelection([hit.id], true);
        const nextSelection = useEditorStore.getState().selection;
        if (!nextSelection.includes(hit.id)) {
          dragRef.current = null;
          return;
        }
      } else if (!selection.includes(hit.id)) {
        useEditorStore.getState().setSelection([hit.id]);
      }

      const editor = useEditorStore.getState();
      if (hit.locked) {
        dragRef.current = null;
        return;
      }
      const ids = editor.selection;
      const selectionRect = selectionBounds(board, ids);
      if (!selectionRect) return;
      editor.beginEdit();
      dragRef.current = {
        kind: 'move',
        start: point,
        before: board,
        ids,
        bounds: selectionRect,
        moved: false
      };
    },
    [board, prototypeActive, selection, spaceDown, toBoard, tool]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const point = toBoard(event.clientX, event.clientY);
      usePointerStore.getState().setPointer(Math.round(point.x), Math.round(point.y), true);
      const drag = dragRef.current;
      if (!drag || !board) return;
      if (drag.kind === 'pan') {
        useUiStore.getState().setPan({
          x: drag.startPan.x + (event.clientX - drag.startClient.x),
          y: drag.startPan.y + (event.clientY - drag.startClient.y)
        });
        return;
      }
      if (drag.kind === 'marquee') {
        setMarquee(normalizeRect(drag.start, point));
        return;
      }
      if (drag.kind === 'create') {
        const rect = normalizeRect(drag.start, point);
        setPreview(rect);
        return;
      }
      if (drag.kind === 'move') {
        let dx = point.x - drag.start.x;
        let dy = point.y - drag.start.y;
        if (event.shiftKey) {
          if (Math.abs(dx) > Math.abs(dy)) dy = 0;
          else dx = 0;
        }
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 0.5) return;
        drag.moved = true;
        const excluded = getRootElements(board)
          .filter((element) => drag.ids.includes(element.id))
          .map((element) => element.id);
        const transformIds = board.elements
          .filter((element) => drag.ids.includes(element.id))
          .map((element) => element.id);
        const moving = { x: drag.bounds.x + dx, y: drag.bounds.y + dy, w: drag.bounds.w, h: drag.bounds.h };
        const ui = useUiStore.getState();
        const snap = computeSnap(moving, othersForSnap(drag.before, [...excluded, ...transformIds]), ui.zoom, {
          gridSize: ui.grid.size,
          snapGrid: ui.grid.snapGrid,
          snapObjects: ui.grid.snapObjects
        });
        const finalDx = dx + snap.dx;
        const finalDy = dy + snap.dy;
        const next = positionElementsFrom(board, drag.before, drag.ids, finalDx, finalDy);
        useEditorStore.getState().setBoardLive(next);
        setGuideLines(snap.guides);
        return;
      }
      if (drag.kind === 'resize') {
        drag.moved = true;
        const ui = useUiStore.getState();
        const gridSize = Math.max(1, ui.grid.size);
        const min = 8;
        let { x, y, w, h } = drag.bounds;
        const right = drag.bounds.x + drag.bounds.w;
        const bottom = drag.bounds.y + drag.bounds.h;
        if (drag.handle.includes('w')) {
          x = Math.min(point.x, right - min);
          w = right - x;
        }
        if (drag.handle.includes('e')) {
          w = Math.max(min, point.x - drag.bounds.x);
        }
        if (drag.handle.includes('n')) {
          y = Math.min(point.y, bottom - min);
          h = bottom - y;
        }
        if (drag.handle.includes('s')) {
          h = Math.max(min, point.y - drag.bounds.y);
        }
        if (ui.grid.snapGrid) {
          if (drag.handle.includes('w')) {
            const snapped = Math.round(x / gridSize) * gridSize;
            w += x - snapped;
            x = snapped;
          }
          if (drag.handle.includes('n')) {
            const snapped = Math.round(y / gridSize) * gridSize;
            h += y - snapped;
            y = snapped;
          }
          if (drag.handle.includes('e') || drag.handle.includes('s')) {
            if (drag.handle.includes('e')) w = Math.round(w / gridSize) * gridSize;
            if (drag.handle.includes('s')) h = Math.round(h / gridSize) * gridSize;
          }
        }
        const dest: Rect = {
          x,
          y,
          w: Math.max(min, w),
          h: Math.max(min, h)
        };
        if (ui.grid.snapObjects) {
          const snap = computeSnap(
            dest,
            othersForSnap(drag.before, board.elements.filter((element) => drag.ids.includes(element.id)).map((element) => element.id)),
            ui.zoom,
            { gridSize: ui.grid.size, snapGrid: false, snapObjects: true }
          );
          if (snap.dx) {
            if (drag.handle.includes('w')) {
              dest.x += snap.dx;
              dest.w -= snap.dx;
            } else if (drag.handle.includes('e')) {
              dest.w += snap.dx;
            }
          }
          if (snap.dy) {
            if (drag.handle.includes('n')) {
              dest.y += snap.dy;
              dest.h -= snap.dy;
            } else if (drag.handle.includes('s')) {
              dest.h += snap.dy;
            }
          }
          dest.w = Math.max(min, dest.w);
          dest.h = Math.max(min, dest.h);
          setGuideLines(snap.guides);
        } else {
          setGuideLines([]);
        }
        const next = scaleElements(board, drag.before, drag.ids, drag.bounds, dest);
        useEditorStore.getState().setBoardLive(next);
        return;
      }
    },
    [board, othersForSnap, toBoard]
  );

  const finishPointer = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      const point = toBoard(event.clientX, event.clientY);
      if (drag) {
        if (drag.kind === 'move' || drag.kind === 'resize') {
          useEditorStore.getState().endEdit();
          setGuideLines([]);
        } else if (drag.kind === 'marquee') {
          const current = useEditorStore.getState().currentBoard();
          if (current) {
            const ids = marqueeSelection(current, normalizeRect(drag.start, point));
            if (ids.length) useEditorStore.getState().setSelection(ids, drag.additive);
          }
          setMarquee(null);
        } else if (drag.kind === 'create') {
          const rect = normalizeRect(drag.start, point);
          const editor = useEditorStore.getState();
          const type = drag.tool;
          let width = rect.w;
          let height = rect.h;
          let x = rect.x;
          let y = rect.y;
          if (type === 'text' && (width < 8 || height < 8)) {
            width = 260;
            height = 60;
            x = drag.start.x;
            y = drag.start.y;
          } else if ((type === 'rectangle' || type === 'ellipse' || type === 'arrow') && (width < 8 || height < 8)) {
            width = type === 'ellipse' ? 120 : type === 'arrow' ? 180 : 160;
            height = type === 'ellipse' ? 120 : type === 'arrow' ? 72 : 100;
            x = drag.start.x;
            y = drag.start.y;
          }
          const id = editor.addElement(type as ElementType, x, y, {
            w: Math.max(4, width),
            h: type === 'line' ? Math.max(1, height) : Math.max(4, height)
          });
          if (type === 'text' && id) editor.setEditing(id);
          editor.setTool('select');
          setPreview(null);
        }
      }
      dragRef.current = null;
      setPanning(false);
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
    },
    [toBoard]
  );

  const handleDoubleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!board || prototypeActive) return;
      const point = toBoard(event.clientX, event.clientY);
      const hit = deepElementAt(board, point);
      if (!hit) return;
      useEditorStore.getState().setSelection([hit.id]);
      const definition = COMPONENT_MAP.get(hit.type);
      if (definition?.supportsText) {
        useEditorStore.getState().setEditing(hit.id);
      }
    },
    [board, prototypeActive, toBoard]
  );

  const handleContextMenu = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (prototypeActive || !board) return;
      event.preventDefault();
      const point = toBoard(event.clientX, event.clientY);
      const hit = findElementAt(board, point.x, point.y);
      if (hit && !selection.includes(hit.id)) {
        useEditorStore.getState().setSelection([hit.id]);
      }
      setMenu({ x: event.clientX, y: event.clientY, element: hit });
    },
    [board, prototypeActive, selection, toBoard]
  );

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    if (event.dataTransfer.types.includes('Files') || event.dataTransfer.types.includes('application/x-vcwf-component')) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    }
  }, []);

  const handleDrop = useCallback(
    async (event: React.DragEvent<HTMLDivElement>) => {
      if (!board) return;
      const point = toBoard(event.clientX, event.clientY);
      const componentType = event.dataTransfer.getData('application/x-vcwf-component');
      if (componentType) {
        event.preventDefault();
        let type = componentType;
        try {
          const parsed = JSON.parse(componentType) as { type?: string };
          if (parsed.type) type = parsed.type;
        } catch {
          /* plain type string */
        }
        const definition = COMPONENT_MAP.get(type as ElementType);
        if (!definition) return;
        const width = definition.width;
        const height = definition.height;
        const id = useEditorStore.getState().addElement(type as ElementType, point.x - width / 2, point.y - height / 2);
        if (id && type === 'text') useEditorStore.getState().setEditing(id);
        return;
      }
      const files = Array.from(event.dataTransfer.files ?? []).filter((file) => file.type.startsWith('image/'));
      if (!files.length) return;
      event.preventDefault();
      let offset = 0;
      for (const file of files) {
        const asset = await imageFromFile(file);
        if (!asset) continue;
        useEditorStore.getState().addAsset(asset);
        const scale = Math.min(1, 480 / Math.max(1, asset.width), 360 / Math.max(1, asset.height));
        useEditorStore.getState().addElement('image', point.x + offset, point.y + offset, {
          w: Math.max(40, Math.round(asset.width * scale)),
          h: Math.max(30, Math.round(asset.height * scale)),
          props: { assetId: asset.id, fit: 'cover' }
        });
        offset += 24;
      }
    },
    [board, toBoard]
  );

  const handlePointerLeave = useCallback(() => {
    usePointerStore.getState().setPointer(0, 0, false);
  }, []);

  const followLink = useCallback((element: WFElement) => {
    const editor = useEditorStore.getState();
    if (!element.link) return;
    const url = editor.prototypeFollowLink(element.link);
    if (url) {
      openExternal(url);
      return;
    }
    if (element.link.kind === 'url' && !/^https?:\/\//i.test(element.link.target)) {
      useUiStore.getState().pushToast('That link is not a valid http(s) address.', 'error');
    }
  }, []);

  const copyMenu = useCallback(async () => {
    const payload = useEditorStore.getState().copySelection();
    if (!payload) return;
    const desktop = getDesktop();
    if (desktop) await desktop.clipboard.writeText(encodeClipboard(payload));
    else await navigator.clipboard?.writeText(encodeClipboard(payload)).catch(() => undefined);
  }, []);

  const pasteMenu = useCallback(async () => {
    const desktop = getDesktop();
    let payload = null;
    try {
      const text = desktop ? await desktop.clipboard.readText() : await navigator.clipboard?.readText();
      payload = text ? decodeClipboard(text) : null;
    } catch {
      payload = null;
    }
    useEditorStore.getState().paste(payload, null);
  }, []);

  const makeSymbol = useCallback(() => {
    const editor = useEditorStore.getState();
    if (!editor.selection.length) return;
    const result = createSymbol(editor.project, editor.boardId, editor.selection, `Symbol ${editor.project.symbols.length + 1}`);
    if (result.project && result.instanceId) {
      useEditorStore.getState().applyProject(result.project, editor.boardId, [result.instanceId]);
      useUiStore.getState().pushToast('Symbol created', 'success');
    }
  }, []);

  if (!board) {
    return (
      <div className="canvas-viewport" data-canvas-viewport ref={viewportRef}>
        <div className="canvas-empty">This board is missing. Choose another board from the Boards panel.</div>
      </div>
    );
  }

  const pageWidth = board.width * zoom;
  const pageHeight = board.height * zoom;
  const pageLeft = size.width / 2 + pan.x - pageWidth / 2;
  const pageTop = size.height / 2 + pan.y - pageHeight / 2;
  const cursor = prototypeActive
    ? 'default'
    : panning
      ? 'grabbing'
      : spaceDown || tool === 'hand'
        ? 'grab'
        : tool === 'select'
          ? 'default'
          : 'crosshair';
  const gridSize = grid.size * zoom;
  const links = board.elements.filter((element) => !element.parentId && !element.hidden && element.link?.target);
  const editingElement = editingId ? board.elements.find((element) => element.id === editingId) ?? null : null;

  return (
    <div
      className="canvas-viewport"
      data-canvas-viewport
      ref={viewportRef}
      data-tool={tool}
      style={{ cursor }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onPointerLeave={handlePointerLeave}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
      onDragOver={handleDragOver}
      onDrop={(event) => void handleDrop(event)}
    >
      {prototypeActive ? <PrototypeBar /> : null}
      <div
        className="canvas-page"
        style={{
          width: pageWidth,
          height: pageHeight,
          transform: `translate(${pageLeft}px, ${pageTop}px)`
        }}
      >
        <BoardSvg
          board={board}
          project={project}
          className="canvas-board"
          title={`${board.name} board`}
          hiddenTextId={editingId}
        />
        {grid.visible && !prototypeActive && gridSize >= 6 ? (
          <div
            className="canvas-grid"
            style={{
              backgroundImage: 'radial-gradient(circle, var(--canvas-grid-dot) 1px, transparent 1.2px)',
              backgroundSize: `${gridSize}px ${gridSize}px`
            }}
          />
        ) : null}
        {prototypeActive ? (
          <svg className="canvas-hotspots" viewBox={`0 0 ${board.width} ${board.height}`} preserveAspectRatio="none">
            {links.map((element) => (
              <rect
                key={element.id}
                x={element.x}
                y={element.y}
                width={element.w}
                height={element.h}
                rx={Math.min(8, element.radius)}
                role="link"
                tabIndex={0}
                aria-label={`Follow link from ${element.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  followLink(element);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    followLink(element);
                  }
                }}
              />
            ))}
          </svg>
        ) : (
          <svg
            className="canvas-overlay"
            viewBox={`0 0 ${board.width} ${board.height}`}
            preserveAspectRatio="none"
            aria-hidden={editingElement ? true : undefined}
          >
            {selectedElements.map((element) => (
              <rect
                key={element.id}
                x={element.x}
                y={element.y}
                width={element.w}
                height={element.h}
                transform={
                  element.rotation
                    ? `rotate(${element.rotation} ${element.x + element.w / 2} ${element.y + element.h / 2})`
                    : undefined
                }
                fill="none"
                stroke="var(--accent)"
                strokeWidth={1 / zoom}
                strokeDasharray={selectedElements.length > 1 ? `${4 / zoom} ${3 / zoom}` : undefined}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {bounds ? (
              <>
                <rect
                  x={bounds.x}
                  y={bounds.y}
                  width={bounds.w}
                  height={bounds.h}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={1.5 / zoom}
                  pointerEvents="none"
                />
                {HANDLES.map((handle) => (
                  <circle
                    key={handle.key}
                    cx={bounds.x + bounds.w * handle.x}
                    cy={bounds.y + bounds.h * handle.y}
                    r={4.5 / zoom}
                    fill="var(--canvas-handle, #fff)"
                    stroke="var(--accent)"
                    strokeWidth={1.4 / zoom}
                    style={{ cursor: handle.cursor }}
                    pointerEvents="all"
                    onPointerDown={(event) => {
                      if (!board || prototypeActive) return;
                      event.stopPropagation();
                      const viewport = viewportRef.current;
                      if (viewport) {
                        try {
                          viewport.setPointerCapture(event.pointerId);
                        } catch {
                          /* ignore */
                        }
                      }
                      useEditorStore.getState().beginEdit();
                      dragRef.current = {
                        kind: 'resize',
                        start: toBoard(event.clientX, event.clientY),
                        before: board,
                        ids: selection,
                        bounds,
                        handle: handle.key,
                        moved: false
                      };
                    }}
                  />
                ))}
              </>
            ) : null}
            {marquee ? (
              <rect
                x={marquee.x}
                y={marquee.y}
                width={marquee.w}
                height={marquee.h}
                fill="var(--accent-soft)"
                stroke="var(--accent)"
                strokeWidth={1 / zoom}
                strokeDasharray={`${4 / zoom} ${3 / zoom}`}
              />
            ) : null}
            {guideLines.map((guide) =>
              guide.axis === 'x' ? (
                <line
                  key={`x-${guide.value}`}
                  x1={guide.value}
                  y1={0}
                  x2={guide.value}
                  y2={board.height}
                  stroke="var(--snap-guide)"
                  strokeWidth={1 / zoom}
                  pointerEvents="none"
                />
              ) : (
                <line
                  key={`y-${guide.value}`}
                  x1={0}
                  y1={guide.value}
                  x2={board.width}
                  y2={guide.value}
                  stroke="var(--snap-guide)"
                  strokeWidth={1 / zoom}
                  pointerEvents="none"
                />
              )
            )}
            {preview ? (
              dragRef.current?.kind === 'create' && dragRef.current.tool === 'ellipse' ? (
                <ellipse
                  cx={preview.x + preview.w / 2}
                  cy={preview.y + preview.h / 2}
                  rx={preview.w / 2}
                  ry={preview.h / 2}
                  fill="var(--accent-soft)"
                  stroke="var(--accent)"
                  strokeWidth={1 / zoom}
                  strokeDasharray={`${5 / zoom} ${4 / zoom}`}
                />
              ) : dragRef.current?.kind === 'create' &&
                (dragRef.current.tool === 'line' || dragRef.current.tool === 'arrow') ? (
                <line
                  x1={dragRef.current.start.x}
                  y1={dragRef.current.start.y}
                  x2={preview.x + preview.w}
                  y2={preview.y + preview.h}
                  stroke="var(--accent)"
                  strokeWidth={2 / zoom}
                />
              ) : (
                <rect
                  x={preview.x}
                  y={preview.y}
                  width={preview.w}
                  height={preview.h}
                  fill="var(--accent-soft)"
                  stroke="var(--accent)"
                  strokeWidth={1 / zoom}
                  strokeDasharray={`${5 / zoom} ${4 / zoom}`}
                />
              )
            ) : null}
          </svg>
        )}
      </div>
      {editingElement ? (
        <TextEditorOverlay
          key={editingElement.id}
          element={editingElement}
          board={board}
          zoom={zoom}
          pan={pan}
          viewportSize={size}
        />
      ) : null}
      {menu ? (
        <>
          <div className="context-backdrop" onPointerDown={() => setMenu(null)} onContextMenu={(event) => event.preventDefault()} />
          <div
            className="context-menu"
            style={{ left: menu.x, top: menu.y }}
            onPointerDown={(event) => event.stopPropagation()}
          >
            {menu.element ? (
              <>
                {COMPONENT_MAP.get(menu.element.type)?.supportsText ? (
                  <button type="button" onClick={() => { useEditorStore.getState().setEditing(menu.element!.id); setMenu(null); }}>
                    Edit text
                  </button>
                ) : null}
                <button type="button" onClick={() => { void copyMenu(); setMenu(null); }}>Copy</button>
                <button type="button" onClick={() => { void pasteMenu(); setMenu(null); }}>Paste</button>
                <button type="button" onClick={() => { useEditorStore.getState().duplicateSelection(); setMenu(null); }}>Duplicate</button>
                <button type="button" className="danger" onClick={() => { useEditorStore.getState().deleteSelection(); setMenu(null); }}>Delete</button>
                <div className="context-separator" />
                <button type="button" onClick={() => { useEditorStore.getState().groupSelection(); setMenu(null); }}>Group</button>
                <button type="button" onClick={() => { useEditorStore.getState().ungroupSelection(); setMenu(null); }}>Ungroup</button>
                <button type="button" onClick={() => { useEditorStore.getState().toggleLockSelection(); setMenu(null); }}>
                  {menu.element.locked ? 'Unlock' : 'Lock'}
                </button>
                <button type="button" onClick={() => { useEditorStore.getState().toggleHiddenSelection(); setMenu(null); }}>Hide</button>
                <div className="context-separator" />
                <button type="button" onClick={() => { useEditorStore.getState().orderSelection('front'); setMenu(null); }}>Bring to front</button>
                <button type="button" onClick={() => { useEditorStore.getState().orderSelection('back'); setMenu(null); }}>Send to back</button>
                <button type="button" onClick={() => { makeSymbol(); setMenu(null); }}>Create symbol</button>
                <button type="button" onClick={() => { useUiStore.getState().setInspectorTab('properties'); setMenu(null); }}>Edit link…</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => { void pasteMenu(); setMenu(null); }}>Paste</button>
                <button type="button" onClick={() => { useEditorStore.getState().selectAll(); setMenu(null); }}>Select all</button>
                <button type="button" onClick={() => { useEditorStore.getState().addBoard(); setMenu(null); }}>New board</button>
                <div className="context-separator" />
                <button type="button" onClick={() => { useUiStore.getState().openDialog('boardSettings'); setMenu(null); }}>Board settings…</button>
                <button type="button" onClick={() => { useUiStore.getState().openDialog('flow'); setMenu(null); }}>Show flow…</button>
              </>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
