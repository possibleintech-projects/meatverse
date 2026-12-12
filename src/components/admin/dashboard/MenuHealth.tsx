import Link from 'next/link';
import { ChartCard } from '@/components/admin/revenue/ChartCard';
import { LayoutGrid, Sparkles, UtensilsCrossed } from 'lucide-react';
import { MetricCard } from '@/components/admin/dashboard/MetricCard';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_ROUTES } from '@/constants/routes';
import type { DashboardStats } from '@/types/admin';

const MAX_UNSOLD = 16;
const ratio = ([on, total]: [number, number]) => `${on} / ${total}`;

export function MenuHealth({ menu }: { menu: DashboardStats['menu'] }) {
  return (
    <ChartCard title={ADMIN_COPY.menuHealth} aside={<Link href={ADMIN_ROUTES.menu} className="font-bold text-neon-deep">{ADMIN_COPY.manageMenu}</Link>}>
      <div className="grid gap-2 sm:grid-cols-3">
        <MetricCard size="sm" label={ADMIN_COPY.menuCategories} value={ratio(menu.categories)} icon={LayoutGrid} tone="green" />
        <MetricCard size="sm" label={ADMIN_COPY.menuDishes} value={ratio(menu.dishes)} icon={UtensilsCrossed} tone="green" />
        <MetricCard size="sm" label={ADMIN_COPY.menuAddons} value={ratio(menu.addons)} icon={Sparkles} tone="amber" />
      </div>
      <p className="mb-2 mt-4 text-[0.65rem] font-semibold text-admin-muted md:text-xs">
        {ADMIN_COPY.unsold} <span className="text-neon-deep">({menu.unsold.length})</span>
      </p>
      {menu.unsold.length === 0 ? (
        <p className="text-xs text-admin-muted md:text-sm">{ADMIN_COPY.allSold}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {menu.unsold.slice(0, MAX_UNSOLD).map((dish) => (
            <li key={dish} className="rounded-full border border-admin-line px-2.5 py-1 text-[0.65rem] md:text-xs">{dish}</li>
          ))}
          {menu.unsold.length > MAX_UNSOLD ? <li className="px-1 py-1 text-[0.65rem] text-admin-muted md:text-xs">+{menu.unsold.length - MAX_UNSOLD}</li> : null}
        </ul>
      )}
    </ChartCard>
  );
}
