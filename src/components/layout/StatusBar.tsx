import { Grid3X3, Magnet, Minus, Plus, Maximize } from 'lucide-react';
import { useEditorStore } from '../../stores/editor';
import { usePointerStore, useUiStore } from '../../stores/ui';

export function StatusBar() {
  const project = useEditorStore((state) => state.project);
  const boardId = useEditorStore((state) => state.boardId);
  const selection = useEditorStore((state) => state.selection);
  const dirty = useEditorStore((state) => state.dirty);
  const tool = useEditorStore((state) => state.tool);
  const zoom = useUiStore((state) => state.zoom);
  const grid = useUiStore((state) => state.grid);
  const pointer = usePointerStore();
  const board = project.boards.find((item) => item.id === boardId);
  const selected = board?.elements.filter((element) => selection.includes(element.id)) ?? [];
  const single = selected.length === 1 ? selected[0] : null;

  return (
    <footer className="statusbar">
      <div className="statusbar-left">
        <span className="status-board">{board?.name ?? 'No board'}</span>
        <span className="status-dim">{board ? `${Math.round(board.width)} × ${Math.round(board.height)}` : '—'}</span>
        <span className="status-divider" />
        <span className="status-selection">
          {single
            ? `${single.name} · ${Math.round(single.w)} × ${Math.round(single.h)}`
            : selected.length > 1
              ? `${selected.length} elements selected`
              : selection.length
                ? `${selection.length} selected`
                : 'Nothing selected'}
        </span>
      </div>
      <div className="statusbar-right">
        <span className="status-cursor" title="Pointer position">
          {pointer.inside ? `${pointer.x}, ${pointer.y}` : '—'}
        </span>
        <span className="status-divider" />
        <button
          type="button"
          className={`status-toggle${grid.visible ? ' active' : ''}`}
          title="Toggle grid"
          onClick={() => useUiStore.getState().toggleGrid()}
        >
          <Grid3X3 size={13} />
          Grid
        </button>
        <button
          type="button"
          className={`status-toggle${grid.snapObjects ? ' active' : ''}`}
          title="Toggle snapping"
          onClick={() => useUiStore.getState().toggleSnap()}
        >
          <Magnet size={13} />
          Snap
        </button>
        <span className="status-divider" />
        <div className="zoom-control">
          <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => useUiStore.getState().zoomOut()}>
            <Minus size={13} />
          </button>
          <button
            type="button"
            className="zoom-value"
            title="Reset to 100%"
            onClick={() => {
              useUiStore.getState().setZoom(1);
              useUiStore.getState().setPan({ x: 0, y: 0 });
            }}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => useUiStore.getState().zoomIn()}>
            <Plus size={13} />
          </button>
          <button type="button" title="Fit to screen" aria-label="Fit to screen" onClick={() => useUiStore.getState().fitToScreen()}>
            <Maximize size={13} />
          </button>
        </div>
        <span className="status-divider" />
        <span className={`status-save${dirty ? ' dirty' : ''}`}>
          {dirty ? 'Unsaved changes' : 'Saved'}
        </span>
        <span className="status-tool">{tool}</span>
      </div>
    </footer>
  );
}
