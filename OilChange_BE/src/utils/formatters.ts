/**
 * Formatting utility functions used across services.
 */

/** Formats a number as US currency string, e.g. 1234.5 → "$1,234.50" */
export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Formats a Date object to a short display string, e.g. "Feb 14, 2026" */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Formats a Date object to a short month-year string, e.g. "Mar 2023" */
export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

/** Formats a Date object to 12-hour time string, e.g. "09:30 AM" */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

/** Calculates percentage, avoiding division by zero */
export function calcPercentage(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 100);
}
