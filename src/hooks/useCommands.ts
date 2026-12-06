import { useCallback } from 'react';
import * as ops from '../lib/operations';
import { createBaseElement } from '../lib/element';
import { decodeClipboard, encodeClipboard } from '../lib/clipboard';
import { getDesktop } from '../lib/desktop';
import { exportBoards } from '../export/exporters';
import { useEditorStore } from '../stores/editor';
import { useUiStore } from '../stores/ui';
import { useProjectFiles } from './useProjectFiles';
import type { AlignMode, ZOrderAction } from '../lib/operations';

function toast(message: string, tone: 'info' | 'success' | 'error' = 'info') {
  useUiStore.getState().pushToast(message, tone);
}

function viewportSize(): { width: number; height: number } {
  const viewport = document.querySelector<HTMLElement>('[data-canvas-viewport]');
  if (!viewport) return { width: 1200, height: 800 };
  const rect = viewport.getBoundingClientRect();
  return { width: rect.width, height: rect.height };
}

function focusBoardRect(rect: { x: number; y: number; w: number; h: number }, maxZoom = 2) {
  const editor = useEditorStore.getState();
  const board = editor.project.boards.find((item) => item.id === editor.boardId);
  if (!board || rect.w <= 0 || rect.h <= 0) return;
  const viewport = viewportSize();
  const padding = 72;
  const scale = Math.min(
    maxZoom,
    Math.max(0.1, Math.min((viewport.width - padding * 2) / rect.w, (viewport.height - padding * 2) / rect.h))
  );
  useUiStore.getState().setZoom(scale);
  useUiStore.getState().setPan({
    x: (board.width / 2 - (rect.x + rect.w / 2)) * scale,
    y: (board.height / 2 - (rect.y + rect.h / 2)) * scale
  });
}

export function useCommands() {
  const files = useProjectFiles();

  const copy = useCallback(async () => {
    const payload = useEditorStore.getState().copySelection();
    if (!payload) return false;
    const desktop = getDesktop();
    if (desktop) await desktop.clipboard.writeText(encodeClipboard(payload));
    else await navigator.clipboard?.writeText(encodeClipboard(payload)).catch(() => undefined);
    toast(payload.elements.length > 1 ? `Copied ${payload.elements.length} elements` : 'Copied', 'success');
    return true;
  }, []);

  const cut = useCallback(async () => {
    const payload = useEditorStore.getState().cutSelection();
    if (!payload) return false;
    const desktop = getDesktop();
    if (desktop) await desktop.clipboard.writeText(encodeClipboard(payload));
    else await navigator.clipboard?.writeText(encodeClipboard(payload)).catch(() => undefined);
    toast('Cut', 'success');
    return true;
  }, []);

  const paste = useCallback(async (at?: { x: number; y: number }) => {
    const desktop = getDesktop();
    let payload = null;
    try {
      const text = desktop ? await desktop.clipboard.readText() : await navigator.clipboard?.readText();
      payload = text ? decodeClipboard(text) : null;
    } catch {
      payload = null;
    }
    const ids = useEditorStore.getState().paste(payload, at ?? null);
    if (ids.length) toast(ids.length > 1 ? `Pasted ${ids.length} elements` : 'Pasted', 'success');
  }, []);

  const quickExport = useCallback(async () => {
    const editor = useEditorStore.getState();
    const board = editor.project.boards.find((item) => item.id === editor.boardId);
    if (!board) return;
    try {
      await exportBoards(editor.project, [board.id], { format: 'png', scale: 2 });
      toast('PNG exported', 'success');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Export failed.', 'error');
    }
  }, []);

  const importImages = useCallback(async () => {
    await files.importImages();
  }, [files]);

  const align = useCallback((mode: AlignMode) => {
    useEditorStore.getState().alignSelection(mode);
  }, []);

  const distribute = useCallback((axis: 'horizontal' | 'vertical') => {
    useEditorStore.getState().distributeSelection(axis);
  }, []);

  const order = useCallback((action: ZOrderAction) => {
    useEditorStore.getState().orderSelection(action);
  }, []);

  const zoomSelection = useCallback(() => {
    const editor = useEditorStore.getState();
    const board = editor.project.boards.find((item) => item.id === editor.boardId);
    if (!board) return;
    if (!editor.selection.length) {
      focusBoardRect({ x: 0, y: 0, w: board.width, h: board.height }, 1.5);
      return;
    }
    const bounds = ops.selectionBounds(board, editor.selection);
    if (bounds) focusBoardRect(bounds, 3);
  }, []);

  const createSymbolFromSelection = useCallback(() => {
    const editor = useEditorStore.getState();
    if (!editor.selection.length) {
      toast('Select something to turn into a symbol.', 'error');
      return;
    }
    const name = `Symbol ${editor.project.symbols.length + 1}`;
    const result = ops.createSymbol(editor.project, editor.boardId, editor.selection, name);
    if (!result.symbolId || !result.instanceId) return;
    useEditorStore.getState().applyProject(result.project, editor.boardId, [result.instanceId]);
    useUiStore.getState().setLeftTab('components');
    toast(`Created “${name}”. Edit the source board to update every copy.`, 'success');
  }, []);

  const detachSymbolFromSelection = useCallback(() => {
    const editor = useEditorStore.getState();
    const board = editor.project.boards.find((item) => item.id === editor.boardId);
    if (!board) return;
    let project = editor.project;
    let selection: string[] = [];
    for (const id of editor.selection) {
      const element = board.elements.find((item) => item.id === id);
      if (element?.type !== 'symbol') continue;
      const result = ops.detachSymbol(project, editor.boardId, id);
      project = result.project;
      selection = selection.concat(result.selection);
    }
    if (selection.length) {
      useEditorStore.getState().applyProject(project, editor.boardId, selection);
      toast('Symbol detached', 'success');
    }
  }, []);

  const insertSymbol = useCallback((symbolId: string) => {
    const editor = useEditorStore.getState();
    const symbol = editor.project.symbols.find((item) => item.id === symbolId);
    const board = editor.project.boards.find((item) => item.id === editor.boardId);
    if (!symbol || !board) return;
    const maxW = Math.min(480, board.width - 80);
    const maxH = Math.min(360, board.height - 80);
    const scale = Math.min(1, maxW / Math.max(1, symbol.width), maxH / Math.max(1, symbol.height));
    const width = Math.max(24, Math.round(symbol.width * scale));
    const height = Math.max(24, Math.round(symbol.height * scale));
    const element = createBaseElement('symbol', Math.round((board.width - width) / 2), Math.round((board.height - height) / 2), {
      w: width,
      h: height,
      name: symbol.name,
      props: { symbolId: symbol.id },
      fill: 'transparent',
      stroke: 'transparent',
      strokeWidth: 0
    });
    useEditorStore.getState().addElements([element], [element.id]);
    toast(`Inserted “${symbol.name}”`, 'success');
  }, []);

  const togglePreview = useCallback(() => {
    const editor = useEditorStore.getState();
    if (editor.prototypeActive) {
      editor.stopPrototype();
      return;
    }
    editor.startPrototype();
    toast('Prototype running — press Esc to exit.', 'info');
  }, []);

  const addBoard = useCallback(() => {
    const id = useEditorStore.getState().addBoard();
    if (id) toast('Board added', 'success');
  }, []);

  const deleteBoard = useCallback(() => {
    const editor = useEditorStore.getState();
    const board = editor.project.boards.find((item) => item.id === editor.boardId);
    if (!board) return;
    useUiStore.getState().requestConfirm({
      title: `Delete “${board.name}”?`,
      message: 'Every element on this board will be removed. You can undo this.',
      confirmLabel: 'Delete board',
      danger: true,
      action: () => {
        useEditorStore.getState().deleteBoard(board.id);
        toast('Board deleted', 'success');
      }
    });
  }, []);

  const runMenuAction = useCallback(
    (action: string) => {
      const editor = useEditorStore.getState();
      const ui = useUiStore.getState();
      switch (action) {
        case 'new-project':
          files.newProject();
          break;
        case 'open-project':
          void files.open();
          break;
        case 'save':
          void files.save();
          break;
        case 'save-as':
          void files.save({ saveAs: true });
          break;
        case 'close-project':
          files.closeProject();
          break;
        case 'import-image':
          void files.importImages();
          break;
        case 'asset-library':
          ui.setLeftTab('assets');
          break;
        case 'export':
          ui.openDialog('export');
          break;
        case 'quick-export-png':
          void quickExport();
          break;
        case 'undo':
          editor.undo();
          break;
        case 'redo':
          editor.redo();
          break;
        case 'cut':
          void cut();
          break;
        case 'copy':
          void copy();
          break;
        case 'paste':
          void paste();
          break;
        case 'duplicate':
          editor.duplicateSelection();
          break;
        case 'delete':
          editor.deleteSelection();
          break;
        case 'select-all':
          editor.selectAll();
          break;
        case 'deselect':
          editor.clearSelection();
          break;
        case 'edit-text':
          if (editor.selection.length === 1) editor.setEditing(editor.selection[0]);
          break;
        case 'group':
          editor.groupSelection();
          break;
        case 'ungroup':
          editor.ungroupSelection();
          break;
        case 'bring-front':
          order('front');
          break;
        case 'bring-forward':
          order('forward');
          break;
        case 'send-backward':
          order('backward');
          break;
        case 'send-back':
          order('back');
          break;
        case 'align-left':
          align('left');
          break;
        case 'align-center':
          align('hcenter');
          break;
        case 'align-right':
          align('right');
          break;
        case 'align-top':
          align('top');
          break;
        case 'align-middle':
          align('vmiddle');
          break;
        case 'align-bottom':
          align('bottom');
          break;
        case 'distribute-horizontal':
        case 'distribute-h':
          distribute('horizontal');
          break;
        case 'distribute-vertical':
        case 'distribute-v':
          distribute('vertical');
          break;
        case 'toggle-left':
          ui.toggleLeft();
          break;
        case 'toggle-right':
          ui.toggleRight();
          break;
        case 'toggle-theme':
          ui.cycleTheme();
          break;
        case 'toggle-grid':
          ui.toggleGrid();
          break;
        case 'toggle-snap':
          ui.toggleSnap();
          break;
        case 'toggle-boards':
          ui.setLeftTab('boards');
          break;
        case 'toggle-library':
          ui.setLeftTab('components');
          break;
        case 'toggle-inspector':
          ui.toggleRight();
          break;
        case 'toggle-layers':
          ui.setInspectorTab('layers');
          break;
        case 'insert-symbol':
          ui.setLeftTab('components');
          toast('Choose a symbol from the Components panel, or create one from a selection.', 'info');
          break;
        case 'open-storage': {
          const desktop = getDesktop();
          if (desktop) {
            void desktop.shell.openStorage();
          } else {
            toast('Storage folders are only available in the desktop app.', 'info');
          }
          break;
        }
        case 'user-guide':
          ui.openDialog('guide');
          break;
        case 'zoom-in':
          ui.zoomIn();
          break;
        case 'zoom-out':
          ui.zoomOut();
          break;
        case 'zoom-fit':
          ui.fitToScreen();
          break;
        case 'zoom-actual':
          ui.setZoom(1);
          ui.setPan({ x: 0, y: 0 });
          break;
        case 'zoom-selection':
          zoomSelection();
          break;
        case 'start-preview':
        case 'toggle-preview':
        case 'preview':
          togglePreview();
          break;
        case 'stop-preview':
          editor.stopPrototype();
          break;
        case 'new-board':
        case 'add-board':
          addBoard();
          break;
        case 'duplicate-board':
          editor.duplicateBoard(editor.boardId);
          toast('Board duplicated', 'success');
          break;
        case 'delete-board':
          deleteBoard();
          break;
        case 'board-settings':
          ui.openDialog('boardSettings');
          break;
        case 'project-settings':
        case 'settings':
          ui.openDialog('projectSettings');
          break;
        case 'show-shortcuts':
        case 'shortcuts':
          ui.openDialog('shortcuts');
          break;
        case 'show-about':
        case 'about':
          ui.openDialog('about');
          break;
        case 'show-flow':
        case 'flow':
          ui.openDialog('flow');
          break;
        case 'create-symbol':
          createSymbolFromSelection();
          break;
        case 'detach-symbol':
          detachSymbolFromSelection();
          break;
        case 'edit-link':
          ui.setInspectorTab('properties');
          toast('Select a single element, then choose a target in the Link section.', 'info');
          break;
        default:
          break;
      }
    },
    [
      align,
      copy,
      createSymbolFromSelection,
      cut,
      deleteBoard,
      detachSymbolFromSelection,
      distribute,
      files,
      order,
      paste,
      quickExport,
      togglePreview,
      zoomSelection
    ]
  );

  return {
    ...files,
    runMenuAction,
    copy,
    cut,
    paste,
    quickExport,
    importImages,
    align,
    distribute,
    order,
    zoomSelection,
    createSymbolFromSelection,
    detachSymbolFromSelection,
    insertSymbol,
    togglePreview,
    addBoard,
    deleteBoard
  };
}

export type Commands = ReturnType<typeof useCommands>;
