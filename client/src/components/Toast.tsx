import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

type ToastVariant = 'success' | 'error';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      window.setTimeout(() => dismiss(id), 3600);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.variant === 'success';
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto animate-fade-in flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-[var(--shadow-popover)] ${
                isSuccess
                  ? 'border-sage-strong bg-forest text-ivory'
                  : 'border-coral-line bg-coral-soft text-ink'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#9EC4AB]" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-coral" />
              )}
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className={`rounded-md p-0.5 transition-colors ${
                  isSuccess ? 'text-ivory/70 hover:text-ivory' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
