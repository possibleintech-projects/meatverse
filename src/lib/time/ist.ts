import { IST } from '@/constants/orders';
import type { RevenuePreset } from '@/types/admin';

const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST.timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const timeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST.timeZone,
  hour: 'numeric',
  minute: '2-digit',
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST.timeZone,
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
});

/** YYYY-MM-DD for the IST calendar day of `date`. */
export function istDate(date: Date = new Date()): string {
  return dateFormatter.format(date);
}

/** UTC instant for 00:00 IST on a YYYY-MM-DD day. */
function istStartOfDay(day: string): Date {
  return new Date(`${day}T00:00:00${IST.offset}`);
}

export function addDays(day: string, days: number): string {
  const date = istStartOfDay(day);
  date.setUTCDate(date.getUTCDate() + days);
  return istDate(date);
}

/** Inclusive IST day range for a revenue preset. Week starts Monday. */
export function presetRange(preset: Exclude<RevenuePreset, 'custom'>, today: string = istDate()): { from: string; to: string } {
  if (preset === 'today') return { from: today, to: today };
  if (preset === 'yesterday') {
    const yesterday = addDays(today, -1);
    return { from: yesterday, to: yesterday };
  }
  if (preset === 'week') {
    const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
    const sinceMonday = (weekday + 6) % 7;
    return { from: addDays(today, -sinceMonday), to: today };
  }
  if (preset === 'month') return { from: `${today.slice(0, 8)}01`, to: today };
  return { from: `${today.slice(0, 5)}01-01`, to: today };
}

/** Half-open UTC interval [start, end) covering inclusive IST days from..to. */
export function istDayBounds(from: string, to: string): { start: string; end: string } {
  return { start: istStartOfDay(from).toISOString(), end: istStartOfDay(addDays(to, 1)).toISOString() };
}

export function formatIstTime(iso: string | null): string {
  return iso ? timeFormatter.format(new Date(iso)) : '';
}

export function formatIstDateTime(iso: string | null): string {
  return iso ? dateTimeFormatter.format(new Date(iso)) : '';
}

export function isIsoDay(value: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

const hourFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: IST.timeZone, hour: '2-digit', hourCycle: 'h23' });

/** 0–23 IST hour of an instant. */
export function istHour(iso: string): number {
  return Number(hourFormatter.format(new Date(iso)));
}

/** Whole days in an inclusive IST range. */
export function daysInRange(from: string, to: string): number {
  return Math.round((istStartOfDay(to).getTime() - istStartOfDay(from).getTime()) / 86_400_000) + 1;
}

/** Same calendar day `months` earlier/later, clamped to the end of a shorter month. */
function shiftMonths(day: string, months: number): string {
  const [year, month, date] = day.split('-').map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(date, lastDay));
  return target.toISOString().slice(0, 10);
}

/**
 * The period to compare with: month-to-date → same days last month, year-to-date → same days last year,
 * a Monday-start week → the previous week, anything else → the same number of days just before.
 */
export function previousRange(range: { from: string; to: string }): { from: string; to: string } {
  const { from, to } = range;
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  if (from.endsWith('-01-01') && from.slice(0, 4) === to.slice(0, 4) && !sameMonth) return { from: shiftMonths(from, -12), to: shiftMonths(to, -12) };
  if (from.endsWith('-01') && sameMonth && from !== to) return { from: shiftMonths(from, -1), to: shiftMonths(to, -1) };
  const length = daysInRange(from, to);
  const isMonday = new Date(`${from}T00:00:00Z`).getUTCDay() === 1;
  if (isMonday && length > 1 && length <= 7) return { from: addDays(from, -7), to: addDays(to, -7) };
  return { from: addDays(from, -length), to: addDays(from, -1) };
}

const relativeFormatter = new Intl.RelativeTimeFormat('en-IN', { numeric: 'auto' });
const RELATIVE_DAYS_MAX = 60;

/** "today", "yesterday", "5 days ago", "3 months ago", counted in IST calendar days. */
export function formatIstDaysAgo(iso: string): string {
  const days = daysInRange(istDate(new Date(iso)), istDate()) - 1;
  return days < RELATIVE_DAYS_MAX ? relativeFormatter.format(-days, 'day') : relativeFormatter.format(-Math.floor(days / 30), 'month');
}
