'use client';

import { Trash2 } from 'lucide-react';
import { QtyStepper } from '@/components/order/QtyStepper';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { useCart } from '@/hooks/useCart';
import { cartUnitPrice } from '@/lib/checkout/cart-store';
import { formatPrice } from '@/lib/menu/format-price';

export function CartLines() {
  const { lines, totalInr, setQty } = useCart();

  return (
    <div>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface/60">
        {lines.map((line) => (
          <li key={line.key} className="flex items-start gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{line.categoryName}</p>
              <p className="font-semibold">{line.name}</p>
              {line.addons.length > 0 ? <p className="text-sm text-muted">{line.addons.map((addon) => addon.label).join(' · ')}</p> : null}
              <p className="mt-1 font-display text-lg font-bold text-lime">{formatPrice(cartUnitPrice(line) * line.qty)}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <QtyStepper name={line.name} value={line.qty} onChange={(next) => setQty(line.key, next)} />
              <button type="button" onClick={() => setQty(line.key, 0)} className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold uppercase tracking-button text-muted transition hover:text-neon">
                <Trash2 className="size-3.5" aria-hidden />
                {CHECKOUT_COPY.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
        <span className="text-sm font-semibold uppercase tracking-eyebrow text-muted">{CHECKOUT_COPY.total}</span>
        <span className="font-display text-4xl font-black text-foreground">{formatPrice(totalInr)}</span>
      </div>
    </div>
  );
}
