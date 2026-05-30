/**
 * Philippine Peso currency formatter
 */
export const PHP = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Short date formatter (e.g., "Jan 15, 2025")
 */
export const DATE_SHORT = new Intl.DateTimeFormat('en-PH', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

/**
 * Full date with weekday
 */
export const DATE_FULL = new Intl.DateTimeFormat('en-PH', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

/**
 * Time formatter (e.g., "2:30 PM")
 */
export const TIME = new Intl.DateTimeFormat('en-PH', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

/**
 * Relative time (Today, Yesterday, or date)
 */
export function relativeDate(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((today - target) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return DATE_SHORT.format(date);
}

/**
 * Format number with commas
 */
export function numberWithCommas(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Calculate days overdue
 */
export function daysOverdue(lastPaymentDate) {
  const last = new Date(lastPaymentDate);
  const now = new Date();
  return Math.max(0, Math.floor((now - last) / (1000 * 60 * 60 * 24)));
}

/**
 * Calculate percentage
 */
export function percent(paid, total) {
  if (total === 0) return 0;
  return Math.min(100, Math.round((paid / total) * 100));
}
