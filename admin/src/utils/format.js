import dayjs from 'dayjs';
import { appTime, now } from './appTime';

const numberFormatter = new Intl.NumberFormat('en-IN');

export const formatNumber = (value) => numberFormatter.format(Number(value) || 0);

/** Shown for missing values. */
export const EMPTY_VALUE = '—';

export const formatDate = (value) => (value ? appTime(value).format('DD MMM YYYY') : EMPTY_VALUE);

export const formatDateTime = (value) => (value ? appTime(value).format('DD MMM YYYY, hh:mm A') : EMPTY_VALUE);

export const formatTime = (value) => (value ? appTime(value).format('hh:mm A') : EMPTY_VALUE);

/** Past time in words, e.g. "Just now", "5 minutes ago", "Yesterday", "3 days ago", or a date after a month. */
export const formatRelativeTime = (value) => {
  if (!value) return EMPTY_VALUE;
  const seconds = Math.max(0, Math.floor(now().diff(dayjs(value)) / 1000));
  const plural = (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'} ago`;
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return plural(minutes, 'minute');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return plural(hours, 'hour');
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 30) return plural(days, 'day');
  return formatDate(value);
};

// Symbols are skipped: "Hardware & Tools Traders" → "HT", "(India) Paints" → "IP".
export const initials = (name = '') =>
  name
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+/u, ''))
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || '?';

/** 10-digit contact number without +91 / 0 prefix, e.g. "9820011223". */
export const toLocalContact = (value = '') => {
  const digits = String(value).replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length > 10 && digits.startsWith('0')) return digits.slice(1);
  return digits;
};

/** Display form of a contact number, e.g. "+91 98200 11223". */
export const formatPhone = (value) => {
  const local = toLocalContact(value);
  if (!local) return '';
  return local.length === 10 ? `+91 ${local.slice(0, 5)} ${local.slice(5)}` : `+91 ${local}`;
};
