import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error' | 'info';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const styles =
    toast.kind === 'success'
      ? 'bg-emerald-950 text-emerald-50 border-emerald-800'
      : toast.kind === 'error'
        ? 'bg-red-950 text-red-50 border-red-800'
        : 'bg-navy-900 text-white border-navy-700';

  const Icon = toast.kind === 'success' ? CheckCircle2 : toast.kind === 'error' ? AlertCircle : Info;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md w-[calc(100vw-2.5rem)]" role="status" aria-live="polite">
      <div className={`flex items-start gap-3 px-4 py-3 rounded-lg border shadow-lg ${styles}`}>
        <Icon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm flex-1 leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="opacity-75 hover:opacity-100 p-0.5"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
