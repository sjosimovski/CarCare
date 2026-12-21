/**
 * features/dashboard/chartTooltip.ts
 * ----------------------------------------------------------------------------
 * Shared Recharts tooltip styling. Colours are CSS variables, so the browser
 * resolves them against the current theme on every hover.
 */

import type { CSSProperties } from 'react';

export const tooltipContentStyle: CSSProperties = {
  backgroundColor: 'hsl(var(--card) / 0.92)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  color: 'hsl(var(--card-foreground))',
  boxShadow: '0 12px 32px -8px rgb(0 0 0 / 0.45)',
  padding: '10px 12px',
};

export const tooltipTextStyle: CSSProperties = {
  color: 'hsl(var(--card-foreground))',
  fontSize: 13,
};
