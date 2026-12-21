/**
 * lib/formatters.ts
 * ----------------------------------------------------------------------------
 * Small, pure helpers for turning raw data into human-readable text. Keeping
 * them in one place means currency/date formatting looks identical everywhere.
 */

/** The single currency used across the app. Change here to switch globally. */
export const CURRENCY = 'EUR';

/** Format a number as money, e.g. 140 → "€140.00". */
export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: CURRENCY }).format(amount);
}

/** Format a kilometre reading, e.g. 142000 → "142,000 km". */
export function formatMileage(km: number): string {
  return `${new Intl.NumberFormat('en-US').format(km)} km`;
}

/** Format an ISO date string, e.g. "2025-03-22" → "22 Mar 2025". */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
}

/**
 * Turn a "YYYY-MM" month key into "Mar ’25" for chart axes. The apostrophe
 * matters: "Mar 25" reads like the 25th of March, "Mar ’25" reads as a year.
 */
export function formatMonth(month: string): string {
  const [year, m] = month.split('-');
  const d = new Date(Number(year), Number(m) - 1, 1);
  const short = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(d);
  return `${short} ’${year!.slice(2)}`;
}

/** Turn a "YYYY-MM" month key into "March 2025" for tooltips. */
export function formatMonthLong(month: string): string {
  const [year, m] = month.split('-');
  const d = new Date(Number(year), Number(m) - 1, 1);
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(d);
}
