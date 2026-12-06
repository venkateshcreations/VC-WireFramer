import { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { TEMPLATES } from '../../templates';
import { BoardThumbnail } from '../sidebar/BoardThumbnail';
import { Modal } from '../ui/Modal';
import type { Project } from '../../types';

function TemplateCard({
  templateId,
  name,
  description,
  preview,
  selected,
  onSelect
}: {
  templateId: string;
  name: string;
  description: string;
  preview: Project;
  selected: boolean;
  onSelect: () => void;
}) {
  const board = preview.boards.find((item) => !item.hidden) ?? preview.boards[0];
  return (
    <button
      type="button"
      className={`template-card${selected ? ' selected' : ''}`}
      onClick={onSelect}
      aria-pressed={selected}
      data-template={templateId}
    >
      <span className="template-preview">
        {board ? <BoardThumbnail project={preview} board={board} /> : <span className="template-blank">Blank</span>}
        {selected ? (
          <span className="template-check">
            <Check size={12} />
          </span>
        ) : null}
      </span>
      <span className="template-copy">
        <strong>{name}</strong>
        <small>{description}</small>
      </span>
    </button>
  );
}

export function NewProjectDialog({
  onCreate,
  onClose
}: {
  onCreate: (templateId: string, name?: string) => void;
  onClose: () => void;
}) {
  const previews = useMemo(() => new Map(TEMPLATES.map((template) => [template.id, template.create()])), []);
  const [templateId, setTemplateId] = useState(TEMPLATES[0]?.id ?? 'blank');
  const [name, setName] = useState(() => previews.get(TEMPLATES[0]?.id ?? 'blank')?.name ?? 'Untitled Project');

  const selectedTemplate = TEMPLATES.find((template) => template.id === templateId) ?? TEMPLATES[0];
  const selectedPreview = previews.get(templateId);

  const choose = (id: string) => {
    setTemplateId(id);
    const preview = previews.get(id);
    if (preview) setName(preview.name);
  };

  return (
    <Modal
      title="Create a new project"
      subtitle="Start from a template, or build on a blank canvas. Everything stays on this computer."
      size="xl"
      onClose={onClose}
      className="new-project-modal"
      footer={
        <>
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="button primary"
            disabled={!selectedTemplate}
            onClick={() => onCreate(templateId, name.trim())}
          >
            Create project <ArrowRight size={14} />
          </button>
        </>
      }
    >
      <div className="new-project-body">
        <div className="template-grid" role="listbox" aria-label="Project templates">
          {TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              templateId={template.id}
              name={template.name}
              description={template.description}
              preview={previews.get(template.id) as Project}
              selected={template.id === templateId}
              onSelect={() => choose(template.id)}
            />
          ))}
        </div>
        <div className="new-project-details">
          <div className="new-project-selected">
            <span className="new-project-eyebrow">Selected template</span>
            <h3>{selectedTemplate?.name}</h3>
            <p>{selectedTemplate?.description}</p>
            {selectedPreview ? (
              <span className="new-project-stats">
                {selectedPreview.boards.filter((board) => !board.hidden).length} board
                {selectedPreview.boards.filter((board) => !board.hidden).length === 1 ? '' : 's'} ·{' '}
                {selectedPreview.boards.reduce((sum, board) => sum + board.elements.length, 0)} elements
              </span>
            ) : null}
          </div>
          <label className="dialog-field">
            <span>Project name</span>
            <input
              className="text-input"
              value={name}
              autoFocus
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && name.trim()) onCreate(templateId, name.trim());
              }}
              placeholder="Untitled Project"
            />
          </label>
          <p className="dialog-hint">You can rename the project later in Project Settings.</p>
        </div>
      </div>
    </Modal>
  );
}
