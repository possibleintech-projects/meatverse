'use client';

import { PageHeader } from '@/components/admin/PageHeader';
import { useMemo, useState } from 'react';
import { KitchenCard, PaymentsCard, StatusCard } from '@/components/admin/dashboard/RangeCards';
import { DashSection } from '@/components/admin/dashboard/DashSection';
import { LiveStrip } from '@/components/admin/dashboard/LiveStrip';
import { MenuHealth } from '@/components/admin/dashboard/MenuHealth';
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

  const paidOrders = useMemo(() => revenue.data?.orders ?? [], [revenue.data]);
  const sales = useMemo(() => buildRevenueStats(paidOrders, range.from, range.to), [paidOrders, range]);
  const prevSales = useMemo(() => (prevRevenue.data ? buildRevenueStats(prevRevenue.data.orders, prev.from, prev.to) : undefined), [prevRevenue.data, prev]);
  const stats = useMemo(
    () => buildDashboardStats({ live: live.data ?? [], created: overview.data ?? [], paidOrders, menu: menu.data }),
    [live.data, overview.data, paidOrders, menu.data],
  );
  const failed = revenue.isError || overview.isError || live.isError || menu.isError;

  const period = shortRange(range);

  const section = ADMIN_COPY.sections;

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader title={ADMIN_COPY.dashboardTitle} description={ADMIN_COPY.dashboardSubtitle} />

      <LiveStrip live={stats.live} />

      <div className="space-y-2 rounded-2xl border border-admin-line bg-admin-soft/60 p-3 md:p-4">
        <RevenueRange value={range} onChange={setRange} />
        <RangeCaption range={range} previous={prev} />
        {failed ? <p className="text-sm text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      </div>

      <DashSection title={section.sales.title} description={section.sales.description}>
        <KpiTiles stats={sales} previous={prevSales} previousLabel={shortRange(prev)} />
        <ChartCard title={ADMIN_COPY.revenueOverTime[sales.granularity]} aside={period}>
          <ColumnChart points={sales.timeline} format={formatPrice} tone="green" label={ADMIN_COPY.revenueOverTime[sales.granularity]} />
        </ChartCard>
      </DashSection>

      <DashSection title={section.ops.title} description={section.ops.description}>
        <div className="grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
          <PaymentsCard payments={stats.payments} period={period} />
          <StatusCard rows={stats.statusRows} period={period} />
          <KitchenCard kitchen={stats.kitchen} period={period} />
        </div>
        <ChartCard title={ADMIN_COPY.peakHours} aside={period}>
          <ColumnChart points={sales.peakHours} format={countFormat} showOrders={false} label={ADMIN_COPY.peakHours} />
        </ChartCard>
      </DashSection>

      <DashSection title={section.dishes.title} description={section.dishes.description}>
        <div className="grid gap-3 md:gap-4 lg:grid-cols-2">
          <ChartCard title={ADMIN_COPY.topDishes} aside={period}>
            <BarList rows={sales.topDishes} />
          </ChartCard>
          <ChartCard title={ADMIN_COPY.categoryRevenue} aside={period}>
            <BarList rows={sales.categories} />
          </ChartCard>
        </div>
      </DashSection>

      <DashSection title={section.menu.title} description={section.menu.description}>
        <MenuHealth menu={stats.menu} />
      </DashSection>
    </div>
  );
}
