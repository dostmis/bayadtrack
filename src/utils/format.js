/**
 * Philippine Peso currency formatter
 */
export const PHP = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const PHPCompact = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * Short date formatter (e.g., "Jan 15, 2025")
 */
export const DATE_SHORT = new Intl.DateTimeFormat('en-PH', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'Asia/Manila',
});

/**
 * Full date with weekday
 */
export const DATE_FULL = new Intl.DateTimeFormat('en-PH', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'Asia/Manila',
});

/**
 * Time formatter (e.g., "2:30 PM")
 */
export const TIME = new Intl.DateTimeFormat('en-PH', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Manila',
});

/**
 * Relative time (Today, Yesterday, or date)
 */
export function relativeDate(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const phtNow = new Date(now.getTime() + (8 * 60 - now.getTimezoneOffset()) * 60000);
  const today = new Date(phtNow.getFullYear(), phtNow.getMonth(), phtNow.getDate());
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
 * Format time string "HH:MM" to 12-hour with AM/PM (e.g., "16:06" → "4:06 PM")
 */
export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.substring(0, 5).split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 || 12;
  return `${hr}:${String(m).padStart(2, '0')} ${ampm}`;
}

/**
 * Calculate percentage
 */
export function percent(paid, total) {
  if (total === 0) return 0;
  return Math.min(100, Math.round((paid / total) * 100));
}

/**
 * Get current date in Philippine Standard Time (UTC+8) as YYYY-MM-DD
 */
export function todayPHT() {
  const now = new Date();
  const pht = new Date(now.getTime() + (8 * 60 - now.getTimezoneOffset()) * 60000);
  return pht.toISOString().split('T')[0];
}

/**
 * Get current time in Philippine Standard Time (UTC+8) as HH:MM
 */
export function nowTimePHT() {
  const now = new Date();
  const pht = new Date(now.getTime() + (8 * 60 - now.getTimezoneOffset()) * 60000);
  return pht.toISOString().substring(11, 16);
}
