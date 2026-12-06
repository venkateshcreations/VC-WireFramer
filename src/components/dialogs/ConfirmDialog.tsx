import { AlertTriangle } from 'lucide-react';
import { useUiStore } from '../../stores/ui';

export function ConfirmDialog() {
  const confirm = useUiStore((state) => state.confirm);
  const resolve = useUiStore((state) => state.resolveConfirm);
  if (!confirm) return null;

  return (
    <div className="modal-backdrop confirm-backdrop" onPointerDown={(event) => { if (event.target === event.currentTarget) resolve(false); }}>
      <div className="modal confirm-modal" role="alertdialog" aria-modal="true" aria-label={confirm.title}>
        <div className={`confirm-icon${confirm.danger ? ' danger' : ''}`}>
          <AlertTriangle size={20} />
        </div>
        <div className="confirm-body">
          <h2>{confirm.title}</h2>
          <p>{confirm.message}</p>
        </div>
        <div className="confirm-actions">
          <button type="button" className="button secondary" onClick={() => resolve(false)}>
            Cancel
          </button>
          <button
            type="button"
            className={`button ${confirm.danger ? 'danger' : 'primary'}`}
            onClick={() => resolve(true)}
            autoFocus
          >
            {confirm.confirmLabel ?? 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
