/**
 * components/ui/dialog.tsx — a lightweight modal dialog.
 * ----------------------------------------------------------------------------
 * Used for the add/edit forms and the delete confirmation. Hand-built (no
 * library) so you can see exactly how it works: a fixed overlay + a centered
 * panel, closed by the backdrop, the X button, or the Escape key.
 */

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Dialog({ open, onClose, title, description, children, className }: DialogProps) {
  // Close on Escape, and lock background scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    // Overlay: dims and softly blurs the page. Clicking it closes the dialog.
    <div
      className="fixed inset-0 z-50 animate-[fade-in_0.2s_ease-out_both] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
      onMouseDown={onClose}
    >
      {/* Panel: stopPropagation so clicks inside don't close it. */}
      <div
        className={cn(
          'animate-scale-in w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl shadow-black/40 lit-edge',
          'max-h-[90vh] overflow-y-auto',
          className,
        )}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
