'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import posthog from 'posthog-js';
import { OptionSheet } from '@/components/checkout/OptionSheet';
import { PriceList, PriceRowText } from '@/components/menu/PriceList';
import { QtyStepper } from '@/components/order/QtyStepper';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { useCart } from '@/hooks/useCart';
import { useLiveMenu } from '@/hooks/useLiveMenu';
import { useShop } from '@/hooks/useShop';
import { lineKey } from '@/lib/checkout/cart-store';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { ShopState } from '@/types/checkout';
import type { MenuCategory, MenuItem, PublicMenu } from '@/types/menu';

type OrderablePriceListProps = {
  category: MenuCategory;
  initialMenu: PublicMenu;
  initialShop: ShopState;
};

const addClass =
  'relative inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-neon/70 px-3 text-xs font-bold uppercase tracking-button transition hover:bg-neon-deep active:bg-neon-deep md:min-h-11 md:gap-1.5 md:px-4 md:text-sm';

/**
 * The category price list with Add / quantity controls. When the shop is closed it
 * renders exactly like the plain price list, with a short note above it.
 */
export function OrderablePriceList({ category: initialCategory, initialMenu, initialShop }: OrderablePriceListProps) {
  const { data: shop } = useShop(initialShop);
  const { data: menu } = useLiveMenu(initialMenu);
  const modifiers = menu?.modifiers ?? [];
  // A category switched off in admin disappears from the live menu: show it with no dishes.
  const category: MenuCategory = menu?.categories.find((row) => row.slug === initialCategory.slug) ?? { ...initialCategory, items: [], addons: [] };
  const { lines, add, setQty } = useCart();
  const [picking, setPicking] = useState<MenuItem | null>(null);
  const options = [...(category.addons ?? []), ...modifiers];
  const hasOptions = options.length > 0;

  if (category.items.length === 0) {
    return <p className="text-sm text-muted">{CHECKOUT_COPY.categoryUnavailable}</p>;
  }

  if (!shop?.isOpen) {
    return (
      <div>
        <p className="mb-4 text-sm text-muted">{CHECKOUT_COPY.shopClosedTitle}</p>
        <PriceList items={category.items} addons={category.addons} />
      </div>
    );
  }

  const qtyOf = (itemId: string) => lines.filter((line) => line.itemId === itemId).reduce((sum, line) => sum + line.qty, 0);

  const addToCart = (item: MenuItem, qty: number, optionIds: string[]) => {
    const addons = options.filter((option) => optionIds.includes(option.id)).map((option) => ({ id: option.id, label: option.name, priceInr: option.priceInr }));
    add({ itemId: item.id, name: item.name, categoryName: category.name, unitPriceInr: item.priceInr, qty, addons });
    posthog.capture('order_item_added', { item: item.name, category: category.name, qty, options: addons.length });
  };

  return (
    <div>
      <ul className="divide-y divide-line border-y border-line">
        {category.items.map((item) => {
          const qty = qtyOf(item.id);
          return (
            <li key={item.id} className={cn('flex items-center gap-3 py-3 transition md:gap-4 md:py-4', qty > 0 && 'bg-neon-deep/5')}>
              <div className="min-w-0 flex-1">
                <PriceRowText item={item} />
              </div>
              <p className="shrink-0 font-display text-2xl font-bold text-lime md:text-3xl">{formatPrice(item.priceInr)}</p>
              <div className="shrink-0">
                {qty > 0 && !hasOptions ? (
                  <QtyStepper name={item.name} value={qty} size="sm" onChange={(next) => setQty(lineKey(item.id, []), next)} />
                ) : (
                  <button type="button" onClick={() => (hasOptions ? setPicking(item) : addToCart(item, 1, []))} aria-label={`${CHECKOUT_COPY.add}: ${item.name}`} className={addClass}>
                    <Plus className="size-3.5 md:size-4" aria-hidden />
                    {CHECKOUT_COPY.add}
                    {qty > 0 ? <span className="absolute -right-1 -top-1 inline-flex size-5 items-center justify-center rounded-full bg-lime text-xs font-bold text-background">{qty}</span> : null}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {category.addons && category.addons.length > 0 ? (
        <div className="mt-8">
          <PriceList items={[]} addons={category.addons} />
        </div>
      ) : null}
      {picking ? (
        <OptionSheet item={picking} categoryName={category.name} options={options} onAdd={(qty, ids) => addToCart(picking, qty, ids)} onClose={() => setPicking(null)} />
      ) : null}
    </div>
  );
}
