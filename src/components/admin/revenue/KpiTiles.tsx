import { ArrowDownRight, ArrowUpRight, IndianRupee, Receipt, ShoppingBag, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import { MetricCard } from '@/components/admin/dashboard/MetricCard';
import { ADMIN_COPY } from '@/constants/admin';
import type { Tone } from '@/lib/admin/tones';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { RevenueStats } from '@/types/admin';

type Kpi = { label: string; value: string; hint: string; current: number; previous?: number; icon: LucideIcon; tone: Tone };

/** Change vs the comparison period: green up, red down, with the arrow so colour is never the only cue. */
function Delta({ current, previous, vsLabel, fallback }: { current: number; previous?: number; vsLabel: string; fallback: string }) {
  if (previous === undefined || previous === 0) return <>{fallback}</>;
  const pct = Math.round(((current - previous) / previous) * 100);
  const up = pct >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="flex items-center gap-1">
      <span className={cn('inline-flex items-center gap-0.5 font-bold', up ? 'text-admin-green-ink' : 'text-neon-deep')}>
        <Icon className="size-3.5 shrink-0" aria-hidden />
        {up ? '+' : ''}
        {pct}%
      </span>
      <span className="truncate">{vsLabel}</span>
    </span>
  );
}

export function KpiTiles({ stats, previous, previousLabel }: { stats: RevenueStats; previous?: RevenueStats; previousLabel?: string }) {
  const vsLabel = previousLabel ? `vs ${previousLabel}` : ADMIN_COPY.vsPrevious;
  const kpis: Kpi[] = [
    { label: ADMIN_COPY.revenueTotal, value: formatPrice(stats.revenue), hint: ADMIN_COPY.hints.revenue, current: stats.revenue, previous: previous?.revenue, icon: IndianRupee, tone: 'green' },
    { label: ADMIN_COPY.revenueOrders, value: String(stats.orders), hint: ADMIN_COPY.hints.orders, current: stats.orders, previous: previous?.orders, icon: ShoppingBag, tone: 'red' },
    { label: ADMIN_COPY.avgOrder, value: formatPrice(stats.avgOrder), hint: ADMIN_COPY.hints.avgOrder, current: stats.avgOrder, previous: previous?.avgOrder, icon: Receipt, tone: 'amber' },
    { label: ADMIN_COPY.itemsSold, value: String(stats.itemsSold), hint: ADMIN_COPY.hints.itemsSold, current: stats.itemsSold, previous: previous?.itemsSold, icon: UtensilsCrossed, tone: 'ink' },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
      {kpis.map((kpi) => (
        <MetricCard
          key={kpi.label}
          label={kpi.label}
          value={kpi.value}
          icon={kpi.icon}
          tone={kpi.tone}
          hint={<Delta current={kpi.current} previous={kpi.previous} vsLabel={vsLabel} fallback={kpi.hint} />}
        />
      ))}
    </div>
  );
}
