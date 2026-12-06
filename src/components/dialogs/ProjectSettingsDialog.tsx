import { useState } from 'react';
import { FolderOpen, HardDrive } from 'lucide-react';
import { useEditorStore } from '../../stores/editor';
import { useUiStore } from '../../stores/ui';
import { getDesktop } from '../../lib/desktop';
import { Modal } from '../ui/Modal';

export function ProjectSettingsDialog({ onClose }: { onClose: () => void }) {
  const project = useEditorStore((state) => state.project);
  const filePath = useEditorStore((state) => state.filePath);
  const [name, setName] = useState(project.name);
  const visible = project.boards.filter((board) => !board.hidden).length;
  const elements = project.boards.reduce((sum, board) => sum + board.elements.length, 0);
  const desktop = getDesktop();

  const save = () => {
    const next = name.trim() || 'Untitled Project';
    useEditorStore.getState().renameProject(next);
    useUiStore.getState().pushToast('Project settings saved.', 'success');
    onClose();
  };

  return (
    <Modal
      title="Project settings"
      subtitle="Project-wide details. Boards have their own sizes and backgrounds."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="button primary" onClick={save}>
            Save project
          </button>
        </>
      }
    >
      <div className="dialog-stack">
        <section className="dialog-section">
          <h3>Name</h3>
          <label className="dialog-field">
            <span>Project name</span>
            <input
              className="text-input"
              value={name}
              autoFocus
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') save();
              }}
              placeholder="Untitled Project"
            />
          </label>
          <p className="dialog-hint">Shown in the title bar and used as the suggested file name.</p>
        </section>

        <section className="dialog-section">
          <h3>Project contents</h3>
          <div className="stats-grid">
            <div className="stat-tile">
              <strong>{visible}</strong>
              <span>Boards</span>
            </div>
            <div className="stat-tile">
              <strong>{elements}</strong>
              <span>Elements</span>
            </div>
            <div className="stat-tile">
              <strong>{project.symbols.length}</strong>
              <span>Symbols</span>
            </div>
            <div className="stat-tile">
              <strong>{project.assets.length}</strong>
              <span>Images</span>
            </div>
          </div>
        </section>

        <section className="dialog-section">
          <h3>Storage</h3>
          <div className="file-line">
            <HardDrive size={15} />
            <div>
              <strong>{filePath ? filePath.split(/[\\/]/).pop() : 'Not saved yet'}</strong>
              <small>{filePath ?? 'Your project is stored in memory until you save it.'}</small>
            </div>
          </div>
          {desktop ? (
            <button type="button" className="button secondary" onClick={() => void desktop.shell.openStorage()}>
              <FolderOpen size={14} /> Open app data folder
            </button>
          ) : null}
          <p className="dialog-hint">
            Projects are portable .vcwf files. Images are embedded, so a project can move between computers without its
            original image files.
          </p>
        </section>
      </div>
    </Modal>
  );
}
