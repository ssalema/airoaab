import { env } from '../config/env.js';

const partsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: env.APP_TIMEZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

/** Year, month (1-12) and day in the app timezone. */
function toYearMonth(date) {
  const parts = Object.fromEntries(partsFormatter.formatToParts(new Date(date)).map((p) => [p.type, p.value]));
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day) };
}

/** App timezone offset from UTC, in ms. */
function zoneOffsetMs(date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: env.APP_TIMEZONE,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** Midnight of a day in the app timezone. */
export function zonedMidnight(year, month, day = 1) {
  const guess = new Date(Date.UTC(year, month - 1, day));
  return new Date(guess.getTime() - zoneOffsetMs(guess));
}

/** Midnight of the date's day, for comparing days. */
export function startOfAppDay(date) {
  const { year, month, day } = toYearMonth(date);
  return zonedMidnight(year, month, day);
}

/** Midnight `months` later. The 31st becomes the last day of a shorter month. */
export function addMonths(date, months) {
  const { year, month, day } = toYearMonth(date);
  const first = new Date(Date.UTC(year, month - 1 + months, 1));
  const [y, m] = [first.getUTCFullYear(), first.getUTCMonth() + 1];
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return zonedMidnight(y, m, Math.min(day, lastDay));
}

/** The date's day in the app timezone as YYMMDD, e.g. 261219. */
export function appDateStamp(date) {
  const { year, month, day } = toYearMonth(date);
  return [year % 100, month, day].map((n) => String(n).padStart(2, '0')).join('');
}
