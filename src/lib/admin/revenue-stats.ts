import { addDays, daysInRange, istDate, istHour } from '@/lib/time/ist';
import type { ChartPoint, RankedRow, RevenueStats } from '@/types/admin';
import type { OrderView } from '@/types/checkout';

const TOP_DISHES = 8;
const MONTHLY_AFTER_DAYS = 62;
/** Hour charts always show at least this window (IST), widened if sales fall outside it. */
const OPEN_HOURS = { from: 11, to: 23 };

const dayLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const weekdayLabel = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: 'UTC' });
const monthDetail = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });

const asUtc = (day: string) => new Date(`${day}T00:00:00Z`);

function hourLabel(hour: number): string {
  const h = hour % 12 || 12;
  return `${h}${hour < 12 ? 'a' : 'p'}`;
}

function hourDetail(hour: number): string {
  return `${hourLabel(hour)}m – ${hourLabel((hour + 1) % 24)}m`;
}

/** Empty buckets for every hour / day / month in the range, so gaps show as zero, not missing. */
function buckets(from: string, to: string, granularity: RevenueStats['granularity']): ChartPoint[] {
  if (granularity === 'hour') {
    return Array.from({ length: 24 }, (_, hour) => ({ key: String(hour), label: hourLabel(hour), detail: hourDetail(hour), value: 0, orders: 0 }));
  }
  const points: ChartPoint[] = [];
  const shortRange = daysInRange(from, to) <= 7;
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const key = granularity === 'day' ? day : day.slice(0, 7);
    if (points.at(-1)?.key === key) continue;
    const date = asUtc(granularity === 'day' ? day : `${key}-01`);
    points.push({
      key,
      label: granularity === 'month' ? monthLabel.format(date) : (shortRange ? weekdayLabel : dayLabel).format(date),
      detail: granularity === 'month' ? monthDetail.format(date) : dayLabel.format(date),
      value: 0,
      orders: 0,
    });
  }
  return points;
}

function trimHours(points: ChartPoint[]): ChartPoint[] {
  const active = points.flatMap((point, hour) => (point.value > 0 ? [hour] : []));
  const first = Math.min(OPEN_HOURS.from, active[0] ?? OPEN_HOURS.from);
  const last = Math.max(OPEN_HOURS.to, active.at(-1) ?? OPEN_HOURS.to);
  return points.slice(first, last + 1);
}

function rank(map: Map<string, RankedRow>, limit?: number): RankedRow[] {
  const rows = [...map.values()].sort((a, b) => b.revenue - a.revenue);
  return limit ? rows.slice(0, limit) : rows;
}

function addTo(map: Map<string, RankedRow>, name: string, revenue: number, qty: number) {
  const row = map.get(name) ?? { name, revenue: 0, qty: 0 };
  row.revenue += revenue;
  row.qty += qty;
  map.set(name, row);
}

/** Aggregates ready orders (bucketed by ready time, IST) for the revenue dashboard. */
export function buildRevenueStats(orders: OrderView[], from: string, to: string): RevenueStats {
  const days = daysInRange(from, to);
  const granularity: RevenueStats['granularity'] = days === 1 ? 'hour' : days > MONTHLY_AFTER_DAYS ? 'month' : 'day';
  const timeline = buckets(from, to, granularity);
  const peakHours = buckets(from, to, 'hour');
  const index = new Map(timeline.map((point, i) => [point.key, i]));
  const dishes = new Map<string, RankedRow>();
  const categories = new Map<string, RankedRow>();
  let revenue = 0;
  let itemsSold = 0;

  for (const order of orders) {
    const at = order.readyAt ?? order.paidAt ?? order.createdAt;
    const hour = istHour(at);
    const day = istDate(new Date(at));
    const key = granularity === 'hour' ? String(hour) : granularity === 'day' ? day : day.slice(0, 7);
    const point = timeline[index.get(key) ?? -1];
    if (point) {
      point.value += order.totalInr;
      point.orders += 1;
    }
    peakHours[hour].value += 1;
    peakHours[hour].orders += 1;
    revenue += order.totalInr;
    for (const item of order.items) {
      itemsSold += item.qty;
      addTo(dishes, item.name, item.lineTotalInr, item.qty);
      addTo(categories, item.categoryName || '—', item.lineTotalInr, item.qty);
    }
  }

  return {
    revenue,
    orders: orders.length,
    avgOrder: orders.length ? Math.round(revenue / orders.length) : 0,
    itemsSold,
    granularity,
    timeline: granularity === 'hour' ? trimHours(timeline) : timeline,
    peakHours: trimHours(peakHours),
    topDishes: rank(dishes, TOP_DISHES),
    categories: rank(categories),
  };
}
