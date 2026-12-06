import { useState } from 'react';
import { Braces, Check, Download, FileCode2, FileImage, FileText, Loader2 } from 'lucide-react';
import { useEditorStore } from '../../stores/editor';
import { useUiStore } from '../../stores/ui';
import { exportBoards } from '../../export/exporters';
import { serializeProject } from '../../lib/project';
import { downloadData, getDesktop } from '../../lib/desktop';
import { BoardThumbnail } from '../sidebar/BoardThumbnail';
import { Modal } from '../ui/Modal';
import type { ExportFormat } from '../../export/exporters';

const FORMATS: { value: 'png' | 'svg' | 'pdf' | 'json'; label: string; hint: string; icon: typeof FileImage }[] = [
  { value: 'png', label: 'PNG', hint: 'Raster image', icon: FileImage },
  { value: 'svg', label: 'SVG', hint: 'Vector file', icon: FileCode2 },
  { value: 'pdf', label: 'PDF', hint: 'Print ready', icon: FileText },
  { value: 'json', label: 'Project', hint: 'Editable .vcwf', icon: Braces }
];

export function ExportDialog({ onClose }: { onClose: () => void }) {
  const project = useEditorStore((state) => state.project);
  const boardId = useEditorStore((state) => state.boardId);
  const format = useUiStore((state) => state.exportFormat);
  const scale = useUiStore((state) => state.exportScale);
  const boards = project.boards.filter((board) => !board.hidden);
  const [selected, setSelected] = useState<string[]>(() => boards.map((board) => board.id));
  const [background, setBackground] = useState(true);
  const [busy, setBusy] = useState(false);

  const selectedBoards = boards.filter((board) => selected.includes(board.id));
  const allSelected = selectedBoards.length === boards.length && boards.length > 0;
  const isJson = format === 'json';
  const canExport = isJson || selectedBoards.length > 0;

  const toggle = (id: string) => {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  const run = async () => {
    if (!canExport || busy) return;
    setBusy(true);
    try {
      if (isJson) {
        const json = serializeProject(project);
        const desktop = getDesktop();
        const defaultName = `${project.name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_') || 'project'}.vcwf`;
        if (desktop) {
          const result = await desktop.exports.save({
            data: json,
            encoding: 'utf8',
            format: 'project',
            defaultName
          });
          if (!result) {
            useUiStore.getState().pushToast('Export canceled.', 'info');
            return;
          }
          useUiStore.getState().pushToast(`Project exported to ${result.path}.`, 'success');
        } else {
          downloadData(json, defaultName, 'utf8', 'application/json');
          useUiStore.getState().pushToast('Project downloaded.', 'success');
        }
        onClose();
        return;
      }

      const result = await exportBoards(project, selectedBoards.map((board) => board.id), {
        format: format as ExportFormat,
        scale,
        background
      });
      if (!result.paths.length) {
        useUiStore.getState().pushToast('Export canceled.', 'info');
        return;
      }
      useUiStore
        .getState()
        .pushToast(
          result.count === 1 ? `Exported 1 board as ${format.toUpperCase()}.` : `Exported ${result.count} boards as ${format.toUpperCase()}.`,
          'success'
        );
      onClose();
    } catch (error) {
      useUiStore.getState().pushToast(error instanceof Error ? error.message : 'Export failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Export"
      subtitle="Choose a format and the boards to include. Files go wherever you choose."
      size="lg"
      onClose={onClose}
      footer={
        <>
          <span className="export-summary">
            {isJson ? 'Whole project' : `${selectedBoards.length} board${selectedBoards.length === 1 ? '' : 's'} selected`}
          </span>
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="button primary" onClick={() => void run()} disabled={!canExport || busy}>
            {busy ? <Loader2 size={14} className="spin" /> : <Download size={14} />}
            {busy ? 'Exporting…' : isJson ? 'Export project' : 'Export boards'}
          </button>
        </>
      }
    >
      <div className="export-layout">
        <div className="export-options">
          <section className="dialog-section">
            <h3>Format</h3>
            <div className="format-grid" role="radiogroup" aria-label="Export format">
              {FORMATS.map((item) => {
                const Icon = item.icon;
                const active = format === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`format-card${active ? ' active' : ''}`}
                    onClick={() => useUiStore.getState().setExportFormat(item.value)}
                  >
                    <Icon size={18} />
                    <strong>{item.label}</strong>
                    <small>{item.hint}</small>
                  </button>
                );
              })}
            </div>
          </section>

          {!isJson ? (
            <>
              <section className="dialog-section">
                <h3>Options</h3>
                {format !== 'svg' ? (
                  <div className="scale-row">
                    <span>Resolution</span>
                    <div className="segmented">
                      {[1, 2, 3, 4].map((value) => (
                        <button
                          key={value}
                          type="button"
                          className={scale === value ? 'active' : ''}
                          onClick={() => useUiStore.getState().setExportScale(value)}
                        >
                          {value}×
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
                {format !== 'pdf' ? (
                  <label className="checkbox-row">
                    <input type="checkbox" checked={background} onChange={(event) => setBackground(event.target.checked)} />
                    <span>Include board background</span>
                  </label>
                ) : null}
                <p className="dialog-hint">
                  {format === 'svg'
                    ? 'SVG files keep text and shapes editable in vector tools.'
                    : format === 'pdf'
                      ? 'PDF files are vector-based and sized to the board dimensions.'
                      : 'PNG files use the board dimensions multiplied by the selected resolution.'}
                </p>
              </section>
            </>
          ) : (
            <section className="dialog-section">
              <h3>Project file</h3>
              <p className="dialog-hint">
                Exports the complete editable project, including every board, symbol and embedded image. You can open the
                .vcwf file later or share it with someone who has VC-WireFramer.
              </p>
            </section>
          )}
        </div>

        {!isJson ? (
          <div className="export-boards">
            <div className="export-boards-head">
              <div>
                <h3>Boards</h3>
                <p>
                  {selectedBoards.length} of {boards.length} selected
                </p>
              </div>
              <div className="export-board-actions">
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setSelected(allSelected ? [] : boards.map((board) => board.id))}
                >
                  {allSelected ? 'Clear all' : 'Select all'}
                </button>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => {
                    const current = boards.find((board) => board.id === boardId) ?? boards[0];
                    if (current) setSelected([current.id]);
                  }}
                >
                  Current only
                </button>
              </div>
            </div>
            <div className="export-board-list">
              {boards.map((board) => {
                const active = selected.includes(board.id);
                return (
                  <button
                    key={board.id}
                    type="button"
                    className={`export-board-row${active ? ' selected' : ''}`}
                    onClick={() => toggle(board.id)}
                    aria-pressed={active}
                  >
                    <span className={`export-check${active ? ' on' : ''}`}>{active ? <Check size={11} /> : null}</span>
                    <span className="export-board-thumb">
                      <BoardThumbnail project={project} board={board} />
                    </span>
                    <span className="export-board-meta">
                      <strong>{board.name}</strong>
                      <small>
                        {board.width} × {board.height}
                        {board.id === project.startBoardId ? ' · Start' : ''}
                      </small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="export-json-preview">
            <Braces size={28} />
            <strong>{project.name}</strong>
            <span>
              {project.boards.length} boards · {project.symbols.length} symbols · {project.assets.length} images
            </span>
          </div>
        )}
      </div>
    </Modal>
  );
}
