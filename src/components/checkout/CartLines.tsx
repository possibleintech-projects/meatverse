'use client';

import { Trash2 } from 'lucide-react';
import { QtyStepper } from '@/components/order/QtyStepper';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { useCart } from '@/hooks/useCart';
import { cartUnitPrice } from '@/lib/checkout/cart-store';
import { formatPrice } from '@/lib/menu/format-price';

/** Compact on phones: name and price on one line, small stepper and icon remove underneath. */
export function CartLines() {
  const { lines, totalInr, setQty } = useCart();

  return (
    <div>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface/60">
        {lines.map((line) => (
          <li key={line.key} className="px-3 py-3 md:p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[0.625rem] font-semibold uppercase tracking-eyebrow text-lime md:text-xs">{line.categoryName}</p>
                <p className="truncate text-sm font-semibold md:text-base">{line.name}</p>
                {line.addons.length > 0 ? <p className="text-xs text-muted md:text-sm">{line.addons.map((addon) => addon.label).join(' · ')}</p> : null}
              </div>
              <p className="shrink-0 font-display text-lg font-bold text-lime md:text-xl">{formatPrice(cartUnitPrice(line) * line.qty)}</p>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <QtyStepper size="sm" name={line.name} value={line.qty} onChange={(next) => setQty(line.key, next)} />
              <button
                type="button"
                onClick={() => setQty(line.key, 0)}
                className="inline-flex size-9 items-center justify-center rounded-full text-muted transition hover:bg-neon-deep/20 hover:text-neon md:size-auto md:min-h-9 md:gap-1 md:px-2 md:text-xs md:font-semibold md:uppercase md:tracking-button"
              >
                <Trash2 className="size-4 md:size-3.5" aria-hidden />
                <span className="sr-only md:not-sr-only">{CHECKOUT_COPY.remove}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3 md:mt-4 md:pt-4">
        <span className="text-xs font-semibold uppercase tracking-eyebrow text-muted md:text-sm">{CHECKOUT_COPY.total}</span>
        <span className="font-display text-3xl font-black text-foreground md:text-4xl">{formatPrice(totalInr)}</span>
      </div>
    </div>
  );
}
