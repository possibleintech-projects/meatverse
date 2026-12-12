'use client';

import Link from 'next/link';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { ROUTES } from '@/constants/routes';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/lib/menu/format-price';

/** Sticky bottom bar that appears once the cart has items. */
export function CartBar() {
  const { count, totalInr } = useCart();
  if (count === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neon/30 bg-background/95 p-3 backdrop-blur md:p-4">
      <Link
        href={ROUTES.checkout}
        className="mx-auto flex min-h-14 max-w-3xl items-center justify-between gap-3 rounded-full bg-neon-deep px-5 font-bold uppercase tracking-button text-foreground glow-neon transition hover:bg-neon"
      >
        <span className="inline-flex items-center gap-2 text-sm">
          <ShoppingBag className="size-5" aria-hidden />
          {count} {CHECKOUT_COPY.items}
        </span>
        <span className="inline-flex items-center gap-2 text-sm">
          {CHECKOUT_COPY.viewCart} · <span className="font-display text-xl">{formatPrice(totalInr)}</span>
          <ChevronRight className="size-5" aria-hidden />
        </span>
      </Link>
    </div>
  );
}
