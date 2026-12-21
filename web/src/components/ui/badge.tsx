/**
 * components/ui/badge.tsx — a small pill label (e.g. engine type, service type).
 */

import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

type Tone = 'default' | 'primary' | 'success' | 'warning' | 'muted';

const tones: Record<Tone, string> = {
  default: 'bg-foreground/10 text-foreground ring-foreground/10',
  primary: 'bg-primary/12 text-primary ring-primary/20',
  success: 'bg-success/12 text-success ring-success/20',
  warning: 'bg-warning/12 text-warning ring-warning/20',
  muted: 'bg-muted/80 text-muted-foreground ring-border',
};

export function Badge({
  className,
  tone = 'default',
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
