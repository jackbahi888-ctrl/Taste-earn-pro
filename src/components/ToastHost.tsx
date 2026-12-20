import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastHostProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export function ToastHost({ toasts, onDismiss }: ToastHostProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-16 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--color-ok)] shrink-0" />
          ) : toast.tone === 'bad' ? (
            <AlertCircle className="w-4 h-4 text-[var(--color-bad)] shrink-0" />
          ) : toast.tone === 'warn' ? (
            <AlertCircle className="w-4 h-4 text-[var(--color-warn)] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[var(--color-gold)] shrink-0" />
          );

        const borderClass =
          toast.tone === 'ok'
            ? 'border-[var(--color-ok)]/35'
            : toast.tone === 'bad'
              ? 'border-[var(--color-bad)]/35'
              : toast.tone === 'warn'
                ? 'border-[var(--color-warn)]/35'
                : 'border-[var(--color-gold)]/35';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl bg-[#1d070d]/95 backdrop-blur-md border ${borderClass} px-4 py-3 text-sm text-[var(--color-ink)] shadow-xl`}
          >
            <div className="mt-0.5">{icon}</div>
            <p className="flex-1 leading-snug">{toast.text}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] min-h-[28px] min-w-[28px] flex items-center justify-center -mr-1 -mt-1 rounded-lg transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
