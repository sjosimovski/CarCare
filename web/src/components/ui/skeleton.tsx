/**
 * components/ui/skeleton.tsx — a shimmering placeholder shown while data loads.
 * Using skeletons (instead of a bare spinner) keeps the layout from jumping
 * when the real content arrives.
 */

import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('shimmer rounded-2xl bg-muted/70 animate-shimmer', className)} {...props} />;
}
