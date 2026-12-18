import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_PDF_COPY } from '@/constants/admin-pdf';
import { buildRevenueStats } from '@/lib/admin/revenue-stats';
import { formatPrice } from '@/lib/menu/format-price';
import { createReport } from '@/lib/pdf/document';
import { orderItems, paymentLabel } from '@/lib/pdf/order-text';
import { formatIstDateTime } from '@/lib/time/ist';
import { describeRange, shortRange } from '@/lib/time/range-label';
import type { RankedRow, RevenueStats } from '@/types/admin';
import type { OrderView } from '@/types/checkout';

type Range = { from: string; to: string };

export type RevenueReportInput = {
  range: Range;
  orders: OrderView[];
  previous: Range;
  /** Orders of the comparison period; undefined while they are still loading. */
  previousOrders?: OrderView[];
};

const copy = ADMIN_PDF_COPY.revenue;

function change(current: number, previous?: number): string {
  if (previous === undefined || previous === 0) return ADMIN_PDF_COPY.dash;
  const pct = Math.round(((current - previous) / previous) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}%`;
}

function summaryRows(stats: RevenueStats, prev?: RevenueStats) {
  const rows: [string, number, number | undefined, (value: number) => string][] = [
    [ADMIN_COPY.revenueTotal, stats.revenue, prev?.revenue, formatPrice],
    [ADMIN_COPY.revenueOrders, stats.orders, prev?.orders, String],
    [ADMIN_COPY.avgOrder, stats.avgOrder, prev?.avgOrder, formatPrice],
    [ADMIN_COPY.itemsSold, stats.itemsSold, prev?.itemsSold, String],
  ];
  return rows.map(([label, current, previous, format]) => [
    label,
    format(current),
    previous === undefined ? ADMIN_PDF_COPY.dash : format(previous),
    change(current, previous),
  ]);
}

const ranked = (rows: RankedRow[]) => rows.map((row) => [row.name, String(row.qty), formatPrice(row.revenue)]);

/** The Revenue page as a printable report: summary vs the previous period, best sellers, categories and every paid order. */
export async function downloadRevenueReport({ range, orders, previous, previousOrders }: RevenueReportInput): Promise<void> {
  const stats = buildRevenueStats(orders, range.from, range.to);
  const prevStats = previousOrders ? buildRevenueStats(previousOrders, previous.from, previous.to) : undefined;
  const report = await createReport(copy.title, describeRange(range));

  report.heading(copy.summary).table({
    head: [copy.metric, copy.thisPeriod, shortRange(previous), copy.change],
    body: summaryRows(stats, prevStats),
    right: [1, 2, 3],
  });

  report.heading(copy.topDishes);
  if (stats.topDishes.length === 0) report.note(ADMIN_PDF_COPY.none);
  else report.table({ head: [copy.dish, copy.qty, copy.amount], body: ranked(stats.topDishes), right: [1, 2], widths: { 1: 60, 2: 90 } });

  report.heading(copy.categories);
  if (stats.categories.length === 0) report.note(ADMIN_PDF_COPY.none);
  else report.table({ head: [copy.category, copy.qty, copy.amount], body: ranked(stats.categories), right: [1, 2], widths: { 1: 60, 2: 90 } });

  const cols = ADMIN_PDF_COPY.columns;
  report.heading(`${copy.orders} (${orders.length})`);
  if (orders.length === 0) report.note(ADMIN_PDF_COPY.none);
  else
    report.table({
      head: [cols.token, cols.paidAt, cols.customer, cols.payment, cols.items, cols.total],
      body: orders.map((order) => [
        order.tokenNumber ? `#${order.tokenNumber}` : ADMIN_PDF_COPY.dash,
        formatIstDateTime(order.paidAt),
        order.customerName,
        paymentLabel(order),
        orderItems(order),
        formatPrice(order.totalInr),
      ]),
      foot: ['', '', '', '', ADMIN_COPY.ordersCount(orders.length), formatPrice(stats.revenue)],
      right: [5],
      widths: { 0: 44, 1: 92, 3: 50, 5: 56 },
    });

  report.save(copy.file(range.from, range.to));
}
