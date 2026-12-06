import { useMemo } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Component as ComponentIcon,
  Copy,
  Group,
  Settings2,
  Shapes,
  Trash2,
  Ungroup,
  Unlink
} from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useEditorStore } from '../../stores/editor';
import { useUiStore } from '../../stores/ui';
import { useCommands } from '../../hooks/useCommands';
import { getDefinition } from '../wireframe/registry';
import { selectionBounds } from '../../lib/operations';
import { translateElements, scaleElements } from '../../lib/operations';
import { FONT_OPTIONS } from '../../constants';
import type { Board, ElementLinkKind, PropValue, WFElement } from '../../types';
import {
  ColorField,
  FieldGrid,
  FieldRow,
  InspectorSection,
  NumberField,
  RangeField,
  SelectField,
  TextField,
  ToggleField
} from './fields';

function useGeometryCommit() {
  return (patch: { x?: number; y?: number; w?: number; h?: number }) => {
    const editor = useEditorStore.getState();
    const board = editor.currentBoard();
    const ids = editor.selection;
    if (!board || !ids.length) return;
    const bounds = selectionBounds(board, ids);
    if (!bounds) return;
    let next = board;
    const dx = patch.x !== undefined ? patch.x - bounds.x : 0;
    const dy = patch.y !== undefined ? patch.y - bounds.y : 0;
    if (dx || dy) next = translateElements(next, ids, dx, dy);
    if (patch.w !== undefined || patch.h !== undefined) {
      next = scaleElements(next, board, ids, bounds, {
        x: patch.x ?? bounds.x,
        y: patch.y ?? bounds.y,
        w: Math.max(1, patch.w ?? bounds.w),
        h: Math.max(1, patch.h ?? bounds.h)
      });
    }
    useEditorStore.getState().commitBoard(next, ids);
  };
}

function useBulkPatch() {
  return (patch: Partial<WFElement>) => {
    const editor = useEditorStore.getState();
    if (!editor.selection.length) return;
    editor.beginEdit();
    const ids = [...editor.selection];
    for (const id of ids) useEditorStore.getState().updateElement(id, patch, false);
    useEditorStore.getState().endEdit();
  };
}

function ActionButtons() {
  const selection = useEditorStore((state) => state.selection);
  const commands = useCommands();
  if (!selection.length) return null;
  return (
    <div className="inspector-quick-actions">
      <button type="button" className="icon-button" title="Duplicate (Ctrl+D)" onClick={() => useEditorStore.getState().duplicateSelection()}>
        <Copy size={14} />
      </button>
      <button type="button" className="icon-button" title="Create symbol" onClick={() => commands.createSymbolFromSelection()}>
        <Shapes size={14} />
      </button>
      <button type="button" className="icon-button" title="Group (Ctrl+G)" onClick={() => useEditorStore.getState().groupSelection()}>
        <Group size={14} />
      </button>
      <button type="button" className="icon-button" title="Ungroup (Ctrl+Shift+G)" onClick={() => useEditorStore.getState().ungroupSelection()}>
        <Ungroup size={14} />
      </button>
    </div>
  );
}

function SelectionHeader({ count }: { count: number }) {
  const selection = useEditorStore((state) => state.selection);
  return (
    <div className="inspector-head">
      <div>
        <h2>{count === 1 ? 'Element' : `${count} elements`}</h2>
        <p>{count === 1 ? 'Edit properties and content' : 'Changes apply to the whole selection'}</p>
      </div>
      <div className="inspector-head-actions">
        <ActionButtons />
        <button type="button" className="icon-button" title="Delete (Del)" onClick={() => useEditorStore.getState().deleteSelection()} disabled={!selection.length}>
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function SingleBadge({ element }: { element: WFElement }) {
  const project = useEditorStore((state) => state.project);
  const definition = getDefinition(element.type);
  const symbol = element.type === 'symbol' ? project.symbols.find((item) => item.id === String(element.props.symbolId ?? '')) : null;
  const label =
    element.type === 'group'
      ? 'Group'
      : symbol
        ? `Symbol · ${symbol.name}`
        : definition?.category ?? element.type;
  return (
    <div className="inspector-element-badge">
      <span className="inspector-element-icon">
        {element.type === 'group' ? <Group size={16} /> : symbol ? <Shapes size={16} /> : <ComponentIcon size={16} />}
      </span>
      <div>
        <strong>{element.name}</strong>
        <small>{label}</small>
      </div>
    </div>
  );
}

function BoardInspector({ board }: { board: Board }) {
  const project = useEditorStore((state) => state.project);
  const update = (patch: Partial<Board>) => useEditorStore.getState().updateBoard(patch);
  const isStart = board.id === project.startBoardId;
  const visibleCount = project.boards.filter((item) => !item.hidden).length;
  return (
    <div className="inspector-body">
      <div className="inspector-head">
        <div>
          <h2>{board.name}</h2>
          <p>Board settings</p>
        </div>
        <button type="button" className="icon-button" title="Open board settings dialog" onClick={() => useUiStore.getState().openDialog('boardSettings')}>
          <Settings2 size={14} />
        </button>
      </div>
      <InspectorSection title="Board">
        <TextField label="Name" value={board.name} onCommit={(name) => update({ name })} />
        <FieldGrid>
          <NumberField label="W" value={board.width} min={120} onCommit={(width) => update({ width })} />
          <NumberField label="H" value={board.height} min={120} onCommit={(height) => update({ height })} />
        </FieldGrid>
        <ColorField label="Background" value={board.background || '#ffffff'} onCommit={(background) => update({ background })} />
        <TextField label="Group" value={board.group} placeholder="Screens" onCommit={(group) => update({ group })} />
        <TextField label="Description" value={board.description} onCommit={(description) => update({ description })} />
        <ToggleField label="Prototype start" checked={isStart} onCommit={() => useEditorStore.getState().setStartBoard(board.id)} />
      </InspectorSection>
      <InspectorSection title="Actions">
        <div className="inspector-action-row">
          <button type="button" className="button secondary" onClick={() => useEditorStore.getState().duplicateBoard(board.id)}>
            Duplicate board
          </button>
          <button
            type="button"
            className="button secondary danger-text"
            disabled={visibleCount <= 1}
            onClick={() =>
              useUiStore.getState().requestConfirm({
                title: 'Delete board?',
                message: `“${board.name}” and its content will be removed.`,
                confirmLabel: 'Delete board',
                danger: true,
                action: () => useEditorStore.getState().deleteBoard(board.id)
              })
            }
          >
            Delete board
          </button>
        </div>
      </InspectorSection>
      <InspectorSection title="Tips" defaultOpen={false}>
        <ul className="inspector-tips">
          <li>Double-click text elements to edit them in place.</li>
          <li>Drag elements to link them to another board in the Link section.</li>
          <li>Press Ctrl+P to run the prototype from the start board.</li>
        </ul>
      </InspectorSection>
    </div>
  );
}

function GeometrySection({ element, count }: { element: WFElement | null; count: number }) {
  const board = useEditorStore((state) => state.project.boards.find((item) => item.id === state.boardId));
  const selection = useEditorStore((state) => state.selection);
  const commit = useGeometryCommit();
  if (!board || !selection.length) return null;
  const bounds = selectionBounds(board, selection);
  if (!bounds) return null;
  return (
    <InspectorSection title={count > 1 ? 'Selection bounds' : 'Layout'}>
      <FieldGrid>
        <NumberField label="X" value={bounds.x} onCommit={(x) => commit({ x })} />
        <NumberField label="Y" value={bounds.y} onCommit={(y) => commit({ y })} />
        <NumberField label="W" value={bounds.w} min={1} onCommit={(w) => commit({ w })} />
        <NumberField label="H" value={bounds.h} min={1} onCommit={(h) => commit({ h })} />
      </FieldGrid>
      {count === 1 && element ? (
        <NumberField label="Rotate" value={element.rotation} min={-360} max={360} onCommit={(rotation) => commitRotation(element, rotation)} suffix="°" />
      ) : null}
    </InspectorSection>
  );
}

function commitRotation(element: WFElement, rotation: number) {
  const editor = useEditorStore.getState();
  editor.beginEdit();
  editor.updateElement(element.id, { rotation }, false);
  editor.endEdit();
}

function AppearanceSection() {
  const bulk = useBulkPatch();
  const selected = useEditorStore(useShallow((state) => {
    const board = state.project.boards.find((item) => item.id === state.boardId);
    if (!board) return [];
    return board.elements.filter((element) => state.selection.includes(element.id));
  }));
  const first = selected[0];
  if (!first) return null;
  return (
    <InspectorSection title="Appearance">
      <ColorField label="Fill" value={first.fill} onCommit={(fill) => bulk({ fill })} />
      <ColorField label="Stroke" value={first.stroke} onCommit={(stroke) => bulk({ stroke })} />
      <FieldGrid>
        <NumberField label="Stroke" value={first.strokeWidth} min={0} max={32} step={0.5} onCommit={(strokeWidth) => bulk({ strokeWidth })} />
        <NumberField label="Radius" value={first.radius} min={0} onCommit={(radius) => bulk({ radius })} />
      </FieldGrid>
      <RangeField label="Opacity" value={Math.round(first.opacity * 100)} onCommit={(value) => bulk({ opacity: value / 100 })} />
    </InspectorSection>
  );
}

function TextSection({ element }: { element: WFElement | null }) {
  const bulk = useBulkPatch();
  const selected = useEditorStore(useShallow((state) => {
    const board = state.project.boards.find((item) => item.id === state.boardId);
    if (!board) return [];
    return board.elements.filter((item) => state.selection.includes(item.id));
  }));
  const supports = selected.length > 0 && selected.every((item) => {
    const definition = getDefinition(item.type);
    return definition?.supportsText || item.type === 'text';
  });
  if (!supports) return null;
  const first = element ?? selected[0];
  const update = (patch: Partial<WFElement>) => {
    if (selected.length === 1 && element) {
      const editor = useEditorStore.getState();
      editor.beginEdit();
      editor.updateElement(element.id, patch, false);
      editor.endEdit();
    } else {
      bulk(patch);
    }
  };
  return (
    <InspectorSection title="Text">
      <TextField label="Content" value={first.text} onCommit={(text) => update({ text })} />
      <FieldRow label="Font">
        <select
          className="select-input"
          value={first.fontFamily}
          onChange={(event) => update({ fontFamily: event.target.value })}
        >
          {!FONT_OPTIONS.some((option) => option.value === first.fontFamily) ? (
            <option value={first.fontFamily}>Current</option>
          ) : null}
          {FONT_OPTIONS.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FieldRow>
      <FieldGrid>
        <NumberField label="Size" value={first.fontSize} min={6} max={240} onCommit={(fontSize) => update({ fontSize })} />
        <SelectField
          label="Weight"
          value={first.fontWeight}
          options={[
            { value: 300, label: 'Light' },
            { value: 400, label: 'Regular' },
            { value: 500, label: 'Medium' },
            { value: 600, label: 'Semibold' },
            { value: 700, label: 'Bold' },
            { value: 800, label: 'Extrabold' }
          ]}
          onCommit={(fontWeight) => update({ fontWeight })}
        />
      </FieldGrid>
      <FieldGrid>
        <NumberField label="Line height" value={first.lineHeight} step={0.05} min={0.5} max={4} onCommit={(lineHeight) => update({ lineHeight })} />
        <NumberField label="Spacing" value={first.letterSpacing} step={0.1} min={-10} max={20} onCommit={(letterSpacing) => update({ letterSpacing })} />
      </FieldGrid>
      <ColorField label="Color" value={first.textColor} onCommit={(textColor) => update({ textColor })} />
      <FieldRow label="Align">
        <span className="align-buttons">
          <button type="button" className={`icon-button${first.textAlign === 'left' ? ' active' : ''}`} onClick={() => update({ textAlign: 'left' })} title="Align left">
            <AlignLeft size={14} />
          </button>
          <button type="button" className={`icon-button${first.textAlign === 'center' ? ' active' : ''}`} onClick={() => update({ textAlign: 'center' })} title="Align center">
            <AlignCenter size={14} />
          </button>
          <button type="button" className={`icon-button${first.textAlign === 'right' ? ' active' : ''}`} onClick={() => update({ textAlign: 'right' })} title="Align right">
            <AlignRight size={14} />
          </button>
          <button type="button" className={`icon-button${first.fontStyle === 'italic' ? ' active' : ''}`} onClick={() => update({ fontStyle: first.fontStyle === 'italic' ? 'normal' : 'italic' })} title="Italic">
            I
          </button>
        </span>
      </FieldRow>
    </InspectorSection>
  );
}

function ComponentFieldsSection({ element }: { element: WFElement }) {
  const definition = getDefinition(element.type);
  if (!definition || !definition.fields.length) return null;
  const commit = (key: string, value: PropValue) => {
    const editor = useEditorStore.getState();
    editor.beginEdit();
    editor.updateElement(element.id, { props: { ...element.props, [key]: value } }, false);
    editor.endEdit();
  };
  return (
    <InspectorSection title={`${definition.name} options`}>
      {definition.fields.map((field) => {
        const raw = element.props[field.key];
        if (field.kind === 'boolean') {
          return <ToggleField key={field.key} label={field.label} checked={Boolean(raw)} onCommit={(value) => commit(field.key, value)} />;
        }
        if (field.kind === 'number') {
          return (
            <NumberField
              key={field.key}
              label={field.label}
              value={typeof raw === 'number' ? raw : Number(raw ?? 0)}
              min={field.min}
              max={field.max}
              step={field.step}
              suffix={field.suffix}
              onCommit={(value) => commit(field.key, value)}
            />
          );
        }
        if (field.kind === 'select') {
          return (
            <SelectField
              key={field.key}
              label={field.label}
              value={String(raw ?? '')}
              options={field.options ?? []}
              onCommit={(value) => commit(field.key, value)}
            />
          );
        }
        if (field.kind === 'color') {
          return <ColorField key={field.key} label={field.label} value={String(raw ?? '#ffffff')} onCommit={(value) => commit(field.key, value)} />;
        }
        if (field.kind === 'textarea') {
          return <TextField key={field.key} label={field.label} value={String(raw ?? '')} onCommit={(value) => commit(field.key, value)} />;
        }
        return (
          <TextField
            key={field.key}
            label={field.label}
            value={String(raw ?? '')}
            placeholder={field.placeholder}
            onCommit={(value) => commit(field.key, value)}
          />
        );
      })}
    </InspectorSection>
  );
}

function LinkSection({ element }: { element: WFElement }) {
  const project = useEditorStore((state) => state.project);
  const boards = project.boards.filter((board) => !board.hidden);
  const kind: ElementLinkKind | 'none' = element.link?.kind ?? 'none';
  const setKind = (next: ElementLinkKind | 'none') => {
    if (next === 'none') {
      useEditorStore.getState().setElementLink(element.id, null);
      return;
    }
    if (next === 'board') {
      const currentId = useEditorStore.getState().boardId;
      const target = boards.find((board) => board.id !== currentId)?.id ?? boards[0]?.id;
      if (target) useEditorStore.getState().setElementLink(element.id, { kind: 'board', target });
      return;
    }
    useEditorStore.getState().setElementLink(element.id, { kind: 'url', target: 'https://example.com' });
  };
  return (
    <InspectorSection title="Prototype link">
      <SelectField
        label="Type"
        value={kind}
        options={[
          { value: 'none', label: 'No link' },
          { value: 'board', label: 'Go to board' },
          { value: 'url', label: 'Open URL' }
        ]}
        onCommit={(value) => setKind(value)}
      />
      {kind === 'board' ? (
        <SelectField
          label="Target"
          value={element.link?.target ?? ''}
          options={boards.map((board) => ({ value: board.id, label: board.name }))}
          onCommit={(target) => useEditorStore.getState().setElementLink(element.id, { kind: 'board', target })}
        />
      ) : null}
      {kind === 'url' ? (
        <TextField
          label="URL"
          value={element.link?.target ?? ''}
          placeholder="https://…"
          onCommit={(target) => {
            if (!target.trim()) return;
            useEditorStore.getState().setElementLink(element.id, { kind: 'url', target: target.trim() });
          }}
        />
      ) : null}
      {element.link ? (
        <button type="button" className="link-button" onClick={() => useEditorStore.getState().setElementLink(element.id, null)}>
          <Unlink size={12} /> Remove link
        </button>
      ) : null}
    </InspectorSection>
  );
}

function ElementInspector({ element }: { element: WFElement }) {
  const project = useEditorStore((state) => state.project);
  const commands = useCommands();
  const symbol = element.type === 'symbol' ? project.symbols.find((item) => item.id === String(element.props.symbolId ?? '')) : null;
  return (
    <div className="inspector-body">
      <div className="inspector-head">
        <div>
          <h2>{element.name}</h2>
          <p>{getDefinition(element.type)?.name ?? (element.type === 'group' ? 'Group' : 'Symbol instance')}</p>
        </div>
        <div className="inspector-head-actions">
          <ActionButtons />
        </div>
      </div>
      <SingleBadge element={element} />
      <InspectorSection title="Basics">
        <TextField label="Name" value={element.name} onCommit={(name) => useEditorStore.getState().updateElement(element.id, { name })} />
        <FieldGrid>
          <ToggleField label="Locked" checked={element.locked} onCommit={(locked) => useEditorStore.getState().updateElement(element.id, { locked })} />
          <ToggleField label="Hidden" checked={element.hidden} onCommit={(hidden) => useEditorStore.getState().updateElement(element.id, { hidden })} />
        </FieldGrid>
      </InspectorSection>
      <GeometrySection element={element} count={1} />
      <AppearanceSection />
      <TextSection element={element} />
      <ComponentFieldsSection element={element} />
      <LinkSection element={element} />
      {element.type === 'group' ? (
        <InspectorSection title="Group">
          <p className="inspector-note">This group contains {Array.isArray(element.props.childIds) ? element.props.childIds.length : 0} child elements.</p>
          <button type="button" className="button secondary" onClick={() => useEditorStore.getState().ungroupSelection()}>
            <Ungroup size={13} /> Ungroup
          </button>
        </InspectorSection>
      ) : null}
      {symbol ? (
        <InspectorSection title="Symbol">
          <p className="inspector-note">Edit the symbol source to update every instance.</p>
          <button type="button" className="button secondary" onClick={() => useEditorStore.getState().setBoard(symbol.boardId)}>
            <Shapes size={13} /> Edit source
          </button>
          <button type="button" className="button secondary" onClick={() => commands.detachSymbolFromSelection()}>
            Detach instance
          </button>
        </InspectorSection>
      ) : null}
    </div>
  );
}

function MultiInspector() {
  const selection = useEditorStore((state) => state.selection);
  const commands = useCommands();
  return (
    <div className="inspector-body">
      <SelectionHeader count={selection.length} />
      <GeometrySection element={null} count={selection.length} />
      <AppearanceSection />
      <TextSection element={null} />
      <InspectorSection title="Arrange">
        <div className="inspector-action-grid">
          <button type="button" className="button secondary" onClick={() => commands.align('left')}>Align left</button>
          <button type="button" className="button secondary" onClick={() => commands.align('hcenter')}>Center</button>
          <button type="button" className="button secondary" onClick={() => commands.align('right')}>Align right</button>
          <button type="button" className="button secondary" onClick={() => commands.align('top')}>Align top</button>
          <button type="button" className="button secondary" onClick={() => commands.align('vmiddle')}>Middle</button>
          <button type="button" className="button secondary" onClick={() => commands.align('bottom')}>Align bottom</button>
        </div>
        <div className="inspector-action-row">
          <button type="button" className="button secondary" onClick={() => useEditorStore.getState().groupSelection()}>
            <Group size={13} /> Group
          </button>
          <button type="button" className="button secondary" onClick={() => useEditorStore.getState().ungroupSelection()}>
            <Ungroup size={13} /> Ungroup
          </button>
        </div>
      </InspectorSection>
    </div>
  );
}

export function PropertiesPanel() {
  const board = useEditorStore((state) => state.project.boards.find((item) => item.id === state.boardId));
  const selection = useEditorStore((state) => state.selection);
  const selected = useEditorStore(useShallow((state) => {
    if (!board) return [];
    return board.elements.filter((element) => state.selection.includes(element.id));
  }));

  if (!board) return null;
  if (!selection.length) return <BoardInspector board={board} />;
  if (selected.length === 1) return <ElementInspector element={selected[0]} />;
  return <MultiInspector />;
}

export function SelectionSummary() {
  const count = useEditorStore((state) => state.selection.length);
  return useMemo(
    () => (
      <span className="selection-summary">
        {count ? `${count} selected` : 'Board'}
      </span>
    ),
    [count]
  );
}
