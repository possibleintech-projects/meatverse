import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { ADMIN_COPY } from '@/constants/admin';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { RevenueStats } from '@/types/admin';

type Kpi = { label: string; value: string; current: number; previous?: number; hero?: boolean };

function Delta({ current, previous, hero, vsLabel }: { current: number; previous?: number; hero?: boolean; vsLabel: string }) {
  if (previous === undefined || previous === 0) return null;
  const pct = Math.round(((current - previous) / previous) * 100);
  const Icon = pct >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <p className={cn('mt-1 flex items-center gap-1 text-[0.6rem] md:text-xs', hero ? 'text-admin-bg/70' : 'text-admin-muted')}>
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span className="font-bold">{pct >= 0 ? '+' : ''}{pct}%</span>
      <span className="truncate">{vsLabel}</span>
    </p>
  );
}

export function KpiTiles({ stats, previous, previousLabel }: { stats: RevenueStats; previous?: RevenueStats; previousLabel?: string }) {
  const vsLabel = previousLabel ? `vs ${previousLabel}` : ADMIN_COPY.vsPrevious;
  const kpis: Kpi[] = [
    { label: ADMIN_COPY.revenueTotal, value: formatPrice(stats.revenue), current: stats.revenue, previous: previous?.revenue, hero: true },
    { label: ADMIN_COPY.revenueOrders, value: String(stats.orders), current: stats.orders, previous: previous?.orders },
    { label: ADMIN_COPY.avgOrder, value: formatPrice(stats.avgOrder), current: stats.avgOrder, previous: previous?.avgOrder },
    { label: ADMIN_COPY.itemsSold, value: String(stats.itemsSold), current: stats.itemsSold, previous: previous?.itemsSold },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 md:gap-3 lg:grid-cols-4">
      {kpis.map((kpi) => (
        <div key={kpi.label} className={cn('min-w-0 rounded-2xl p-3 md:p-4', kpi.hero ? 'bg-admin-ink text-admin-bg' : 'border border-admin-line')}>
          <p className={cn('text-[0.6rem] font-bold uppercase tracking-eyebrow md:text-xs', kpi.hero ? 'text-admin-bg/70' : 'text-admin-muted')}>{kpi.label}</p>
          <p className="mt-0.5 truncate font-display text-2xl font-black tabular-nums md:text-3xl lg:text-4xl">{kpi.value}</p>
          <Delta current={kpi.current} previous={kpi.previous} hero={kpi.hero} vsLabel={vsLabel} />
        </div>
      ))}
    </div>
  );
}
