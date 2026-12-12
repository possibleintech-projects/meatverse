'use client';

import Link from 'next/link';
import { CartLines } from '@/components/checkout/CartLines';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { ShopClosedNotice } from '@/components/checkout/ShopClosedNotice';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { ROUTES } from '@/constants/routes';
import { useCart } from '@/hooks/useCart';
import { useShop } from '@/hooks/useShop';
import type { ShopState } from '@/types/checkout';

export function CheckoutView({ initialShop }: { initialShop: ShopState }) {
  const { lines } = useCart();
  const { data: shop } = useShop(initialShop);
  const isOpen = shop?.isOpen ?? false;

  if (lines.length === 0) {
    return (
      <div className="mt-5 rounded-2xl border border-line bg-surface p-5 md:mt-8 md:p-6">
        <p className="text-sm text-muted md:text-base">{CHECKOUT_COPY.cartEmpty}</p>
        <Link href={ROUTES.menu} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-neon-deep px-5 text-sm font-bold uppercase tracking-button">
          {CHECKOUT_COPY.backToOrder}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-5 grid gap-6 md:mt-8 md:grid-cols-[1.2fr_1fr] md:gap-8">
      <section aria-label={CHECKOUT_COPY.cartTitle}>
        <CartLines />
      </section>
      <section className="space-y-4">
        {!isOpen ? <ShopClosedNotice /> : null}
        <CheckoutForm disabled={!isOpen} />
      </section>
    </div>
  );
}
