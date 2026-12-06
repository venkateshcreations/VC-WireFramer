import { useEffect, useState } from 'react';
import { Monitor, Smartphone, Square, Tablet } from 'lucide-react';
import { BOARD_PRESETS } from '../../constants';
import { useEditorStore } from '../../stores/editor';
import { useUiStore } from '../../stores/ui';
import { ColorField, FieldGrid, FieldRow, NumberField, TextField, ToggleField } from '../inspector/fields';
import { Modal } from '../ui/Modal';
import type { Board } from '../../types';

const presetIcon = (name: string) => {
  if (/mobile|phone/i.test(name)) return <Smartphone size={14} />;
  if (/tablet/i.test(name)) return <Tablet size={14} />;
  if (/square/i.test(name)) return <Square size={14} />;
  return <Monitor size={14} />;
};

export function BoardSettingsDialog({ onClose }: { onClose: () => void }) {
  const board = useEditorStore((state) => state.project.boards.find((item) => item.id === state.boardId));
  const project = useEditorStore((state) => state.project);
  const [draft, setDraft] = useState<Board | null>(board ?? null);
  const [start, setStart] = useState(board?.id === project.startBoardId);

  useEffect(() => {
    if (!board) onClose();
  }, [board, onClose]);

  if (!board || !draft) return null;
  const patch = (next: Partial<Board>) => setDraft((current) => (current ? { ...current, ...next } : current));

  const save = () => {
    const name = draft.name.trim() || 'Untitled board';
    useEditorStore.getState().updateBoard({
      name,
      width: Math.max(120, Math.round(draft.width)),
      height: Math.max(120, Math.round(draft.height)),
      background: draft.background,
      group: draft.group.trim() || 'Screens',
      description: draft.description
    });
    if (start) useEditorStore.getState().setStartBoard(draft.id);
    useUiStore.getState().pushToast(`Board “${name}” updated.`, 'success');
    onClose();
  };

  return (
    <Modal
      title="Board settings"
      subtitle="Size, appearance and prototype details for the current board."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="button primary" onClick={save}>
            Save board
          </button>
        </>
      }
    >
      <div className="dialog-stack">
        <section className="dialog-section">
          <h3>Basics</h3>
          <TextField label="Name" value={draft.name} onCommit={(name) => patch({ name })} />
          <FieldGrid>
            <NumberField label="Width" value={draft.width} min={120} max={8000} suffix="px" onCommit={(width) => patch({ width })} />
            <NumberField label="Height" value={draft.height} min={120} max={8000} suffix="px" onCommit={(height) => patch({ height })} />
          </FieldGrid>
          <ColorField label="Background" value={draft.background || '#ffffff'} onCommit={(background) => patch({ background })} />
          <TextField label="Group" value={draft.group} placeholder="Screens" onCommit={(group) => patch({ group })} />
          <FieldRow label="Description">
            <textarea
              className="text-area"
              rows={3}
              value={draft.description}
              placeholder="What is this screen for?"
              onChange={(event) => patch({ description: event.target.value })}
            />
          </FieldRow>
        </section>

        <section className="dialog-section">
          <h3>Presets</h3>
          <div className="preset-grid">
            {BOARD_PRESETS.map((preset) => {
              const active = draft.width === preset.width && draft.height === preset.height;
              return (
                <button
                  key={preset.name}
                  type="button"
                  className={`preset-card${active ? ' active' : ''}`}
                  onClick={() => patch({ width: preset.width, height: preset.height })}
                >
                  {presetIcon(preset.name)}
                  <span>{preset.name}</span>
                  <small>
                    {preset.width} × {preset.height}
                  </small>
                </button>
              );
            })}
          </div>
        </section>

        <section className="dialog-section">
          <ToggleField
            label="Use as prototype start"
            checked={start}
            onCommit={(checked) => setStart(checked)}
          />
          <p className="dialog-hint">Prototype preview starts at this board and follows element links.</p>
        </section>
      </div>
    </Modal>
  );
}
