import { daysInRange } from '@/lib/time/ist';

type Range = { from: string; to: string };

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' });
const fullDay = fmt({ weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
const weekdayDay = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
const dayMonth = fmt({ day: 'numeric', month: 'short' });
const dayMonthYear = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
const monthYear = fmt({ month: 'long', year: 'numeric' });

const asDate = (day: string) => new Date(`${day}T00:00:00Z`);

/** Human label for an inclusive IST day range: the day, week dates, month or year it covers. */
export function describeRange({ from, to }: Range): string {
  const start = asDate(from);
  const end = asDate(to);
  if (from === to) return fullDay.format(start);
  const days = daysInRange(from, to);
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  if (sameYear && from.endsWith('-01-01')) return `${from.slice(0, 4)} · ${dayMonth.format(start)} – ${dayMonth.format(end)} (${days} days)`;
  if (from.slice(0, 7) === to.slice(0, 7) && from.endsWith('-01')) return `${monthYear.format(start)} · ${dayMonth.format(start)} – ${dayMonth.format(end)} (${days} days)`;
  if (days <= 7 && sameYear) return `${weekdayDay.format(start)} – ${weekdayDay.format(end)} ${to.slice(0, 4)} (${days} days)`;
  return `${(sameYear ? dayMonth : dayMonthYear).format(start)} – ${dayMonthYear.format(end)} (${days} days)`;
}

/** Short label for chart corners and "vs" text. */
export function shortRange({ from, to }: Range): string {
  if (from === to) return weekdayDay.format(asDate(from));
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  return `${(sameYear ? dayMonth : dayMonthYear).format(asDate(from))} – ${dayMonthYear.format(asDate(to))}`;
}
