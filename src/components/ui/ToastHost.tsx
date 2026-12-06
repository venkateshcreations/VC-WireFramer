import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useUiStore, type Toast } from '../../stores/ui';

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useUiStore((state) => state.dismissToast);
  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(toast.id), 4200);
    return () => window.clearTimeout(timer);
  }, [dismiss, toast.id]);

  const Icon = toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertTriangle : Info;

  return (
    <div className={`toast toast-${toast.tone}`} role="status">
      <Icon size={16} className="toast-icon" />
      <span className="toast-message">{toast.message}</span>
      <button type="button" className="toast-close" onClick={() => dismiss(toast.id)} aria-label="Dismiss">
        <X size={13} />
      </button>
    </div>
  );
}

export function ToastHost() {
  const toasts = useUiStore((state) => state.toasts);
  return (
    <div className="toast-host" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
