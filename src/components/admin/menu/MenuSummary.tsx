import { EyeOff, LayoutGrid, Sparkles, UtensilsCrossed } from 'lucide-react';
import { MetricCard } from '@/components/admin/dashboard/MetricCard';
import { ADMIN_COPY } from '@/constants/admin';
import type { AdminMenu } from '@/types/admin';

/** At-a-glance counts above the category list. */
export function MenuSummary({ menu }: { menu: AdminMenu }) {
  const dishes = menu.categories.flatMap((category) => category.items);
  const addons = [...menu.categories.flatMap((category) => category.addons), ...menu.modifiers];
  const liveDishes = dishes.filter((item) => item.is_active).length;
  const copy = ADMIN_COPY.menuSummary;
  const hints = ADMIN_COPY.menuSummaryHints;

  return (
    <div className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
      <MetricCard label={copy.categories} value={`${menu.categories.filter((category) => category.is_active).length} / ${menu.categories.length}`} hint={hints.categories} icon={LayoutGrid} tone="green" />
      <MetricCard label={copy.dishes} value={`${liveDishes} / ${dishes.length}`} hint={hints.dishes} icon={UtensilsCrossed} tone="green" />
      <MetricCard label={copy.hidden} value={dishes.length - liveDishes} hint={hints.hidden} icon={EyeOff} tone={dishes.length - liveDishes > 0 ? 'amber' : 'ink'} />
      <MetricCard label={copy.addons} value={`${addons.filter((addon) => addon.is_enabled).length} / ${addons.length}`} hint={hints.addons} icon={Sparkles} tone="red" />
    </div>
  );
}
