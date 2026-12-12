'use client';

import { useMemo, useState } from 'react';
import { KitchenCard, PaymentsCard, StatusCard } from '@/components/admin/dashboard/RangeCards';
import { LiveStrip } from '@/components/admin/dashboard/LiveStrip';
import { MenuHealth } from '@/components/admin/dashboard/MenuHealth';
import { adminTitle } from '@/components/admin/menu/fields';
import { RangeCaption } from '@/components/admin/RangeCaption';
import { RevenueRange } from '@/components/admin/RevenueRange';
import { BarList } from '@/components/admin/revenue/BarList';
import { ChartCard } from '@/components/admin/revenue/ChartCard';
import { ColumnChart } from '@/components/admin/revenue/ColumnChart';
import { KpiTiles } from '@/components/admin/revenue/KpiTiles';
import { ADMIN_COPY } from '@/constants/admin';
import { useAdminMenu } from '@/hooks/useAdminMenu';
import { useLiveOrders, useOverviewOrders, useRevenueOrders, type DayRange } from '@/hooks/useRangeOrders';
import { buildDashboardStats } from '@/lib/admin/dashboard-stats';
import { buildRevenueStats } from '@/lib/admin/revenue-stats';
import { formatPrice } from '@/lib/menu/format-price';
import { presetRange, previousRange } from '@/lib/time/ist';
import { shortRange } from '@/lib/time/range-label';

const countFormat = (value: number) => String(value);

/** One screen for the whole business: live kitchen, revenue, payments, orders, kitchen speed, dishes and menu. */
export function DashboardView() {
  const [range, setRange] = useState<DayRange>(() => presetRange('today'));
  const prev = useMemo(() => previousRange(range), [range]);
  const revenue = useRevenueOrders(range);
  const prevRevenue = useRevenueOrders(prev);
  const overview = useOverviewOrders(range);
  const live = useLiveOrders();
  const menu = useAdminMenu();

  const ready = useMemo(() => revenue.data?.orders ?? [], [revenue.data]);
  const sales = useMemo(() => buildRevenueStats(ready, range.from, range.to), [ready, range]);
  const prevSales = useMemo(() => (prevRevenue.data ? buildRevenueStats(prevRevenue.data.orders, prev.from, prev.to) : undefined), [prevRevenue.data, prev]);
  const stats = useMemo(
    () => buildDashboardStats({ live: live.data ?? [], created: overview.data ?? [], ready, menu: menu.data }),
    [live.data, overview.data, ready, menu.data],
  );
  const failed = revenue.isError || overview.isError || live.isError || menu.isError;

  const period = shortRange(range);

  return (
    <div className="space-y-3 md:space-y-4">
      <h1 className={adminTitle}>{ADMIN_COPY.dashboardTitle}</h1>
      <LiveStrip live={stats.live} />
      <RevenueRange value={range} onChange={setRange} />
      <RangeCaption range={range} previous={prev} />
      {failed ? <p className="text-sm text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      <KpiTiles stats={sales} previous={prevSales} previousLabel={shortRange(prev)} />

      <div className="grid gap-3 md:gap-4 lg:grid-cols-3">
        <ChartCard title={ADMIN_COPY.revenueOverTime[sales.granularity]} aside={period} className="lg:col-span-2">
          <ColumnChart points={sales.timeline} format={formatPrice} label={ADMIN_COPY.revenueOverTime[sales.granularity]} />
        </ChartCard>
        <PaymentsCard payments={stats.payments} period={period} />
      </div>

      <div className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        <StatusCard rows={stats.statusRows} period={period} />
        <KitchenCard kitchen={stats.kitchen} period={period} />
        <ChartCard title={ADMIN_COPY.peakHours} aside={period} className="md:col-span-2 lg:col-span-1">
          <ColumnChart points={sales.peakHours} format={countFormat} showOrders={false} label={ADMIN_COPY.peakHours} />
        </ChartCard>
      </div>

      <div className="grid gap-3 md:gap-4 lg:grid-cols-2">
        <ChartCard title={ADMIN_COPY.topDishes} aside={period}>
          <BarList rows={sales.topDishes} />
        </ChartCard>
        <ChartCard title={ADMIN_COPY.categoryRevenue} aside={period}>
          <BarList rows={sales.categories} />
        </ChartCard>
      </div>

      <MenuHealth menu={stats.menu} />
    </div>
  );
}
