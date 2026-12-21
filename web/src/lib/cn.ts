/**
 * lib/cn.ts
 * ----------------------------------------------------------------------------
 * `cn` merges CSS class names. clsx handles conditional classes
 * (cn('a', isActive && 'b')) and tailwind-merge resolves conflicts so the last
 * Tailwind class wins (cn('p-2', 'p-4') → 'p-4'). Used by every UI component.
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
