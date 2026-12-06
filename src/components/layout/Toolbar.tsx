import {
  ArrowUpRight,
  Circle,
  EyeOff,
  Grid3X3,
  Hand,
  Lock,
  Magnet,
  Maximize,
  Minus,
  MousePointer2,
  Play,
  Plus,
  Square,
  Type,
  Unlock,
  Eye
} from 'lucide-react';
import { useEditorStore } from '../../stores/editor';
import { useUiStore } from '../../stores/ui';
import { useCommands } from '../../hooks/useCommands';
import type { AlignMode } from '../../lib/operations';
import type { EditorTool } from '../../stores/editor';

const TOOLS: { id: EditorTool; label: string; icon: React.ReactNode; key: string }[] = [
  { id: 'select', label: 'Select', icon: <MousePointer2 size={15} />, key: 'V' },
  { id: 'hand', label: 'Pan', icon: <Hand size={15} />, key: 'H' },
  { id: 'rectangle', label: 'Rectangle', icon: <Square size={15} />, key: 'R' },
  { id: 'ellipse', label: 'Ellipse', icon: <Circle size={15} />, key: 'O' },
  { id: 'line', label: 'Line', icon: <Minus size={15} />, key: 'L' },
  { id: 'arrow', label: 'Arrow', icon: <ArrowUpRight size={15} />, key: 'A' },
  { id: 'text', label: 'Text', icon: <Type size={15} />, key: 'T' }
];

const ALIGNMENTS: { id: AlignMode; label: string }[] = [
  { id: 'left', label: 'Align left' },
  { id: 'hcenter', label: 'Align horizontal center' },
  { id: 'right', label: 'Align right' },
  { id: 'top', label: 'Align top' },
  { id: 'vmiddle', label: 'Align vertical center' },
  { id: 'bottom', label: 'Align bottom' }
];

function AlignGlyph({ mode }: { mode: AlignMode }) {
  const vertical = mode === 'top' || mode === 'vmiddle' || mode === 'bottom';
  const guide = mode === 'left' || mode === 'top' ? 3 : mode === 'right' || mode === 'bottom' ? 21 : 12;
  const bars = [-6, 0, 6].map((offset, index) => {
    if (vertical) {
      const width = index === 1 ? 12 : 8;
      const x = mode === 'top' ? guide : mode === 'bottom' ? guide - width : guide - width / 2;
      return <rect key={offset} x={x} y={8 + offset} width={width} height={3.5} rx={1} />;
    }
    const height = index === 1 ? 12 : 8;
    const y = mode === 'left' ? guide : mode === 'right' ? guide - height : guide - height / 2;
    return <rect key={offset} x={8 + offset} y={y} width={3.5} height={height} rx={1} />;
  });
  return (
    <svg viewBox="0 0 24 24" width={15} height={15} fill="currentColor" aria-hidden="true">
      <line
        x1={vertical ? guide : 2}
        y1={vertical ? 2 : guide}
        x2={vertical ? guide : 22}
        y2={vertical ? 22 : guide}
        stroke="currentColor"
        strokeWidth={1}
        opacity={0.45}
      />
      {bars}
    </svg>
  );
}

function DistributeGlyph({ axis }: { axis: 'horizontal' | 'vertical' }) {
  if (axis === 'horizontal') {
    return (
      <svg viewBox="0 0 24 24" width={15} height={15} fill="currentColor" aria-hidden="true">
        <rect x={2} y={6} width={4} height={12} rx={1} />
        <rect x={10} y={4} width={4} height={16} rx={1} />
        <rect x={18} y={6} width={4} height={12} rx={1} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width={15} height={15} fill="currentColor" aria-hidden="true">
      <rect x={6} y={2} width={12} height={4} rx={1} />
      <rect x={4} y={10} width={16} height={4} rx={1} />
      <rect x={6} y={18} width={12} height={4} rx={1} />
    </svg>
  );
}

export function Toolbar() {
  const tool = useEditorStore((state) => state.tool);
  const selection = useEditorStore((state) => state.selection);
  const prototypeActive = useEditorStore((state) => state.prototypeActive);
  const zoom = useUiStore((state) => state.zoom);
  const grid = useUiStore((state) => state.grid);
  const commands = useCommands();
  const hasSelection = selection.length > 0;
  const locked = useEditorStore((state) => {
    const board = state.project.boards.find((item) => item.id === state.boardId);
    if (!board || !state.selection.length) return false;
    return state.selection.every((id) => board.elements.find((element) => element.id === id)?.locked);
  });
  const hidden = useEditorStore((state) => {
    const board = state.project.boards.find((item) => item.id === state.boardId);
    if (!board || !state.selection.length) return false;
    return state.selection.every((id) => board.elements.find((element) => element.id === id)?.hidden);
  });

  if (prototypeActive) {
    return (
      <div className="toolbar toolbar-prototype">
        <span className="toolbar-prototype-note">
          <Play size={14} /> Prototype is running. Click hotspots to navigate.
        </span>
        <div className="toolbar-group toolbar-right">
          <button type="button" className="toolbar-button primary" onClick={() => useEditorStore.getState().stopPrototype()}>
            Exit preview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="toolbar">
      <div className="toolbar-group tool-group" role="toolbar" aria-label="Tools">
        {TOOLS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`tool-button${tool === entry.id ? ' active' : ''}`}
            title={`${entry.label} (${entry.key})`}
            aria-pressed={tool === entry.id}
            onClick={() => useEditorStore.getState().setTool(entry.id)}
          >
            {entry.icon}
          </button>
        ))}
      </div>

      <span className="toolbar-divider" />

      <div className="toolbar-group" aria-label="Alignment">
        {ALIGNMENTS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className="tool-button"
            title={entry.label}
            disabled={selection.length < 2}
            onClick={() => commands.align(entry.id)}
          >
            <AlignGlyph mode={entry.id} />
          </button>
        ))}
        <button
          type="button"
          className="tool-button"
          title="Distribute horizontally"
          disabled={selection.length < 3}
          onClick={() => commands.distribute('horizontal')}
        >
          <DistributeGlyph axis="horizontal" />
        </button>
        <button
          type="button"
          className="tool-button"
          title="Distribute vertically"
          disabled={selection.length < 3}
          onClick={() => commands.distribute('vertical')}
        >
          <DistributeGlyph axis="vertical" />
        </button>
      </div>

      <span className="toolbar-divider" />

      <div className="toolbar-group" aria-label="Selection actions">
        <button
          type="button"
          className="tool-button"
          title={locked ? 'Unlock selection' : 'Lock selection'}
          disabled={!hasSelection}
          onClick={() => useEditorStore.getState().toggleLockSelection()}
        >
          {locked ? <Lock size={15} /> : <Unlock size={15} />}
        </button>
        <button
          type="button"
          className="tool-button"
          title={hidden ? 'Show selection' : 'Hide selection'}
          disabled={!hasSelection}
          onClick={() => useEditorStore.getState().toggleHiddenSelection()}
        >
          {hidden ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>
      </div>

      <div className="toolbar-group toolbar-right" aria-label="View">
        <button
          type="button"
          className={`tool-button${grid.visible ? ' active' : ''}`}
          title="Toggle grid"
          onClick={() => useUiStore.getState().toggleGrid()}
        >
          <Grid3X3 size={15} />
        </button>
        <button
          type="button"
          className={`tool-button${grid.snapObjects ? ' active' : ''}`}
          title="Toggle snapping"
          onClick={() => useUiStore.getState().toggleSnap()}
        >
          <Magnet size={15} />
        </button>
        <span className="toolbar-divider" />
        <div className="toolbar-zoom">
          <button type="button" className="tool-button" title="Zoom out" onClick={() => useUiStore.getState().zoomOut()}>
            <Minus size={14} />
          </button>
          <button
            type="button"
            className="zoom-readout"
            title="Reset zoom"
            onClick={() => {
              useUiStore.getState().setZoom(1);
              useUiStore.getState().setPan({ x: 0, y: 0 });
            }}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button type="button" className="tool-button" title="Zoom in" onClick={() => useUiStore.getState().zoomIn()}>
            <Plus size={14} />
          </button>
          <button type="button" className="tool-button" title="Fit to screen (Ctrl+0)" onClick={() => useUiStore.getState().fitToScreen()}>
            <Maximize size={14} />
          </button>
        </div>
        <span className="toolbar-divider" />
        <button type="button" className="toolbar-button primary" title="Preview prototype (Ctrl+P)" onClick={() => commands.togglePreview()}>
          <Play size={13} />
          Preview
        </button>
      </div>
    </div>
  );
}
