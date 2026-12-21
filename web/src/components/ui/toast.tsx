/**
 * components/ui/toast.tsx
 * ----------------------------------------------------------------------------
 * A tiny toast (pop-up notification) system via React context.
 *
 * Wrap the app in <ToastProvider>, then anywhere call:
 *     const toast = useToast();
 *     toast.success('Vehicle saved');
 *     toast.error('Something went wrong');
 *
 * Toasts auto-dismiss after a few seconds.
 */

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, XCircle, Info } from 'lucide-react';
import { cn } from '../../lib/cn';

type ToastKind = 'success' | 'error' | 'info';
interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ToastApi {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

// NOTE: React 18 exports useCallback (not useCallback as a named import issue);
// we import from 'react' below correctly.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((kind: ToastKind, message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, kind, message }]);
    // Remove it after 4 seconds.
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const api: ToastApi = {
    success: (m) => push('success', m),
    error: (m) => push('error', m),
    info: (m) => push('info', m),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* The stack of toasts, fixed to the bottom-right corner. */}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const icon = {
    success: <CheckCircle2 className="h-5 w-5 text-success" />,
    error: <XCircle className="h-5 w-5 text-destructive" />,
    info: <Info className="h-5 w-5 text-primary" />,
  }[toast.kind];

  return (
    <div
      className={cn(
        'animate-slide-in flex items-center gap-3 rounded-xl border border-border bg-card/95 px-4 py-3 shadow-xl shadow-black/30 backdrop-blur',
        'min-w-[260px] max-w-sm',
      )}
    >
      {icon}
      <span className="text-sm">{toast.message}</span>
    </div>
  );
}

/** Hook to fire toasts from any component. */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
