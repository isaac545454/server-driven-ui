import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  description?: string;
  type: ToastType;
  exiting: boolean;
}

interface ToastOptions {
  message: string;
  description?: string;
  type?: ToastType;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const ICONS: Record<ToastType, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
};

const STYLES: Record<ToastType, string> = {
  success: 'border-spotify-green/40 bg-spotify-dark',
  error: 'border-red-500/40 bg-spotify-dark',
  info: 'border-white/20 bg-spotify-dark',
};

const ICON_STYLES: Record<ToastType, string> = {
  success: 'bg-spotify-green/20 text-spotify-green',
  error: 'bg-red-500/20 text-red-400',
  info: 'bg-white/10 text-spotify-light',
};

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4500);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto flex items-start gap-3 min-w-[280px] max-w-sm rounded-lg border px-4 py-3 shadow-xl shadow-black/40 backdrop-blur-sm ${
        item.exiting ? 'animate-toast-out' : 'animate-toast-in'
      } ${STYLES[item.type]}`}
    >
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${ICON_STYLES[item.type]}`}
      >
        {ICONS[item.type]}
      </span>
      <div className="flex-1 min-w-0 pt-0.5">
        <p className="text-sm font-medium text-white">{item.message}</p>
        {item.description && (
          <p className="text-xs text-spotify-light mt-1 leading-relaxed">
            {item.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 text-spotify-light hover:text-white transition-colors text-xs mt-0.5"
        aria-label="Fechar"
      >
        ✕
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 280);
  }, []);

  const toast = useCallback(
    ({ message, description, type = 'info' }: ToastOptions) => {
      const id = crypto.randomUUID();
      setToasts((prev) => [
        ...prev,
        { id, message, description, type, exiting: false },
      ]);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-label="Notificações"
        className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((item) => (
          <ToastCard
            key={item.id}
            item={item}
            onDismiss={() => dismiss(item.id)}
          />
        ))}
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
