import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronsDown,
  ChevronsUp,
  Eye,
  EyeOff,
  Folder,
  Image as ImageIcon,
  Lock,
  Type,
  Unlock
} from 'lucide-react';
import { useEditorStore } from '../../stores/editor';
import { useCommands } from '../../hooks/useCommands';
import { getDefinition } from '../wireframe/registry';
import type { Board, WFElement } from '../../types';

type DropHint = 'above' | 'below' | 'inside';

function siblingOrder(board: Board, parentId: string | null): string[] {
  if (!parentId) return board.elements.filter((element) => !element.parentId).map((element) => element.id);
  const parent = board.elements.find((element) => element.id === parentId);
  return parent && Array.isArray(parent.props.childIds) ? (parent.props.childIds as string[]) : [];
}

function dropIndex(board: Board, parentId: string | null, targetId: string, draggedId: string, above: boolean): number {
  const ids = siblingOrder(board, parentId);
  const targetIndex = ids.indexOf(targetId);
  if (targetIndex < 0) return ids.length;
  const draggedIndex = ids.indexOf(draggedId);
  let index = above ? targetIndex + 1 : targetIndex;
  if (draggedIndex >= 0 && draggedIndex < index) index -= 1;
  return Math.max(0, index);
}

function elementIcon(element: WFElement) {
  if (element.type === 'group') return <Folder size={12} />;
  if (element.type === 'image' || element.type === 'imagePlaceholder') return <ImageIcon size={12} />;
  if (element.type === 'text' || element.type === 'heading' || element.type === 'paragraph' || element.type === 'label') {
    return <Type size={12} />;
  }
  const definition = getDefinition(element.type);
  return <span className="layer-type-dot" title={definition?.category ?? element.type} />;
}

function LayerRow({
  element,
  depth,
  board,
  dragId,
  setDragId
}: {
  element: WFElement;
  depth: number;
  board: Board;
  dragId: string | null;
  setDragId: (id: string | null) => void;
}) {
  const selection = useEditorStore((state) => state.selection);
  const selected = selection.includes(element.id);
  const childIds = Array.isArray(element.props.childIds) ? (element.props.childIds as string[]) : [];
  const [open, setOpen] = useState(true);
  const [dropHint, setDropHint] = useState<DropHint | null>(null);
  const map = useMemo(() => new Map(board.elements.map((item) => [item.id, item])), [board.elements]);
  const children = childIds
    .map((id) => map.get(id))
    .filter((child): child is WFElement => Boolean(child))
    .reverse();

  const hintFor = (event: React.DragEvent): DropHint => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
    if (element.type === 'group' && ratio > 0.3 && ratio < 0.7) return 'inside';
    return ratio < 0.5 ? 'above' : 'below';
  };

  const dropOn = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const dragged = event.dataTransfer.getData('application/x-vcwf-layer') || dragId;
    const hint = dropHint ?? hintFor(event);
    setDragId(null);
    setDropHint(null);
    if (!dragged || dragged === element.id) return;
    const editor = useEditorStore.getState();
    if (element.type === 'group' && hint === 'inside') {
      editor.moveLayer(dragged, element.id, childIds.length);
      setOpen(true);
      return;
    }
    const parent = element.parentId ?? null;
    editor.moveLayer(dragged, parent, dropIndex(board, parent, element.id, dragged, hint === 'above'));
  };

  return (
    <>
      <div
        className={`layer-row${selected ? ' selected' : ''}${element.hidden ? ' is-hidden' : ''}${dropHint ? ` drop-${dropHint}` : ''}`}
        style={{ paddingLeft: 8 + depth * 14 }}
        draggable
        onDragStart={(event) => {
          setDragId(element.id);
          event.dataTransfer.setData('application/x-vcwf-layer', element.id);
          event.dataTransfer.effectAllowed = 'move';
        }}
        onDragEnd={() => {
          setDragId(null);
          setDropHint(null);
        }}
        onDragLeave={() => setDropHint(null)}
        onDragOver={(event) => {
          if (event.dataTransfer.types.includes('application/x-vcwf-layer')) {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            const next = hintFor(event);
            if (next !== dropHint) setDropHint(next);
          }
        }}
        onDrop={dropOn}
        onClick={(event) => useEditorStore.getState().setSelection([element.id], event.shiftKey || event.metaKey || event.ctrlKey)}
        onDoubleClick={() => {
          const definition = getDefinition(element.type);
          if (definition?.supportsText) {
            useEditorStore.getState().setSelection([element.id]);
            useEditorStore.getState().setEditing(element.id);
          }
        }}
        title={`${element.name} · ${element.type}`}
      >
        <button
          type="button"
          className={`layer-expander${childIds.length ? '' : ' empty'}${open ? ' open' : ''}`}
          onClick={(event) => {
            event.stopPropagation();
            if (childIds.length) setOpen((value) => !value);
          }}
          tabIndex={childIds.length ? 0 : -1}
        >
          {childIds.length ? <span className="layer-chevron">▸</span> : null}
        </button>
        <span className="layer-icon">{elementIcon(element)}</span>
        <span className="layer-name">{element.name}</span>
        <span className="layer-actions">
          <button
            type="button"
            className={`layer-action${element.hidden ? ' active' : ''}`}
            title={element.hidden ? 'Show' : 'Hide'}
            onClick={(event) => {
              event.stopPropagation();
              useEditorStore.getState().updateElement(element.id, { hidden: !element.hidden });
            }}
          >
            {element.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
          </button>
          <button
            type="button"
            className={`layer-action${element.locked ? ' active' : ''}`}
            title={element.locked ? 'Unlock' : 'Lock'}
            onClick={(event) => {
              event.stopPropagation();
              useEditorStore.getState().updateElement(element.id, { locked: !element.locked });
            }}
          >
            {element.locked ? <Lock size={12} /> : <Unlock size={12} />}
          </button>
        </span>
      </div>
      {open
        ? children.map((child) => (
            <LayerRow key={child.id} element={child} depth={depth + 1} board={board} dragId={dragId} setDragId={setDragId} />
          ))
        : null}
    </>
  );
}

export function LayersPanel() {
  const board = useEditorStore((state) => state.project.boards.find((item) => item.id === state.boardId));
  const count = useEditorStore((state) => state.selection.length);
  const commands = useCommands();
  const [dragId, setDragId] = useState<string | null>(null);

  if (!board) return null;
  const roots = board.elements.filter((element) => !element.parentId).slice().reverse();

  return (
    <div className="layers-panel">
      <div className="layers-head">
        <div>
          <h3>Layers</h3>
          <p>{board.elements.filter((element) => !element.parentId).length} top-level · {count ? `${count} selected` : 'nothing selected'}</p>
        </div>
        <div className="layers-zorder">
          <button type="button" className="icon-button" title="Bring to front (Ctrl+])" disabled={!count} onClick={() => commands.order('front')}>
            <ChevronsUp size={14} />
          </button>
          <button type="button" className="icon-button" title="Bring forward" disabled={!count} onClick={() => commands.order('forward')}>
            <ArrowUp size={14} />
          </button>
          <button type="button" className="icon-button" title="Send backward" disabled={!count} onClick={() => commands.order('backward')}>
            <ArrowDown size={14} />
          </button>
          <button type="button" className="icon-button" title="Send to back (Ctrl+[)" disabled={!count} onClick={() => commands.order('back')}>
            <ChevronsDown size={14} />
          </button>
        </div>
      </div>
      <div className="layer-list">
        {roots.length === 0 ? <p className="sidebar-hint">This board is empty. Add components from the library.</p> : null}
        {roots.map((element) => (
          <LayerRow key={element.id} element={element} depth={0} board={board} dragId={dragId} setDragId={setDragId} />
        ))}
      </div>
    </div>
  );
}
