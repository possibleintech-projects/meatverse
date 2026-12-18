'use client';

import { DownloadPdfButton } from '@/components/admin/DownloadPdfButton';
import { PageHeader } from '@/components/admin/PageHeader';
import { useMemo, useState } from 'react';
import { RangeCaption } from '@/components/admin/RangeCaption';
import { RevenueRange } from '@/components/admin/RevenueRange';
import { BarList } from '@/components/admin/revenue/BarList';
import { ChartCard } from '@/components/admin/revenue/ChartCard';
import { ColumnChart } from '@/components/admin/revenue/ColumnChart';
import { KpiTiles } from '@/components/admin/revenue/KpiTiles';
import { RevenueOrders } from '@/components/admin/revenue/RevenueOrders';
import { ADMIN_COPY } from '@/constants/admin';
import { useRevenueOrders as useRevenue, type DayRange } from '@/hooks/useRangeOrders';
import { buildRevenueStats } from '@/lib/admin/revenue-stats';
import { formatPrice } from '@/lib/menu/format-price';
import { presetRange, previousRange } from '@/lib/time/ist';
import { shortRange } from '@/lib/time/range-label';

const countFormat = (value: number) => String(value);

/** Revenue dashboard: KPIs vs previous period, revenue over time, top dishes, categories, peak hours, order list. */
export function RevenueView() {
  const [range, setRange] = useState<DayRange>(() => presetRange('today'));
  const prev = useMemo(() => previousRange(range), [range]);
  const current = useRevenue(range);
  const previous = useRevenue(prev);

  const stats = useMemo(() => buildRevenueStats(current.data?.orders ?? [], range.from, range.to), [current.data, range]);
  const prevStats = useMemo(() => (previous.data ? buildRevenueStats(previous.data.orders, prev.from, prev.to) : undefined), [previous.data, prev]);

  const period = shortRange(range);

  async function downloadPdf() {
    const { downloadRevenueReport } = await import('@/lib/pdf/revenue-report');
    await downloadRevenueReport({ range, orders: current.data?.orders ?? [], previous: prev, previousOrders: previous.data?.orders });
  }

  return (
    <div className="space-y-3 md:space-y-4">
      <PageHeader
        title={ADMIN_COPY.revenueTitle}
        description={ADMIN_COPY.pageSubtitles.revenue}
        actions={<DownloadPdfButton onDownload={downloadPdf} disabled={!current.data} />}
      />
      <RevenueRange value={range} onChange={setRange} />
      <RangeCaption range={range} previous={prev} />
      {current.isError ? <p className="text-sm text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      <KpiTiles stats={stats} previous={prevStats} previousLabel={shortRange(prev)} />
      <ChartCard title={ADMIN_COPY.revenueOverTime[stats.granularity]} aside={period}>
        <ColumnChart points={stats.timeline} format={formatPrice} tone="green" label={ADMIN_COPY.revenueOverTime[stats.granularity]} />
      </ChartCard>
      <div className="grid gap-3 md:gap-4 lg:grid-cols-2">
        <ChartCard title={ADMIN_COPY.topDishes} aside={period}>
          <BarList rows={stats.topDishes} />
        </ChartCard>
        <ChartCard title={ADMIN_COPY.categoryRevenue} aside={period}>
          <BarList rows={stats.categories} />
        </ChartCard>
      </div>
      {stats.granularity !== 'hour' ? (
        <ChartCard title={ADMIN_COPY.peakHours} aside={period}>
          <ColumnChart points={stats.peakHours} format={countFormat} showOrders={false} label={ADMIN_COPY.peakHours} />
        </ChartCard>
      ) : null}
      <RevenueOrders orders={current.data?.orders ?? []} />
    </div>
  );
}
