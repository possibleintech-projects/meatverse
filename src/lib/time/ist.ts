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
export function istStartOfDay(day: string): Date {
  return new Date(`${day}T00:00:00${IST.offset}`);
}

function addDays(day: string, days: number): string {
  const date = istStartOfDay(day);
  date.setUTCDate(date.getUTCDate() + days);
  return istDate(date);
}

/** Inclusive IST day range for a revenue preset. Week starts Monday. */
export function presetRange(preset: Exclude<RevenuePreset, 'custom'>, today: string = istDate()): { from: string; to: string } {
  if (preset === 'today') return { from: today, to: today };
  if (preset === 'week') {
    const weekday = istStartOfDay(today).getUTCDay();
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
