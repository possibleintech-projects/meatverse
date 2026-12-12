'use client';

import Link from 'next/link';
import { StatusBadge } from '@/components/checkout/StatusBadge';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { ORDER_STATUS } from '@/constants/orders';
import { ROUTES } from '@/constants/routes';
import { useOrderStatus } from '@/hooks/useOrderStatus';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { OrderStatus } from '@/types/checkout';

const STATUS_BODY: Partial<Record<OrderStatus, string>> = {
  paid: CHECKOUT_COPY.paidBody,
  preparing: CHECKOUT_COPY.preparingBody,
  ready: CHECKOUT_COPY.readyBody,
  failed: CHECKOUT_COPY.failedBody,
};

export function OrderStatusView({ orderId }: { orderId: string }) {
  const { data: order, isPending, isError } = useOrderStatus(orderId);

  if (isPending) return <p className="mt-10 text-muted" aria-live="polite">{CHECKOUT_COPY.statusLoading}</p>;
  if (isError || !order) return <p className="mt-10 text-neon">{CHECKOUT_COPY.statusNotFound}</p>;

  const isReady = order.status === ORDER_STATUS.ready;
  const hasToken = order.tokenNumber !== null;

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-2">
      <section aria-live="polite" className={cn('flex flex-col items-center justify-center rounded-3xl border p-8 text-center', isReady ? 'border-lime glow-neon' : 'border-neon/40')}>
        <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{CHECKOUT_COPY.statusEyebrow}</p>
        <p className={cn('font-display font-black italic leading-none tabular-nums', hasToken ? 'text-[clamp(7rem,30vw,14rem)]' : 'mt-4 text-2xl', isReady ? 'text-lime' : 'text-foreground')}>
          {hasToken ? order.tokenNumber : order.status === ORDER_STATUS.failed ? CHECKOUT_COPY.displayEmpty : CHECKOUT_COPY.tokenPending}
        </p>
        <StatusBadge status={order.status} className="mt-4" />
        {STATUS_BODY[order.status] ? <p className="mt-3 max-w-xs text-sm text-muted">{STATUS_BODY[order.status]}</p> : null}
        {order.status === ORDER_STATUS.failed ? (
          <Link href={ROUTES.checkout} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-neon-deep px-5 text-sm font-bold uppercase tracking-button">
            {CHECKOUT_COPY.tryAgain}
          </Link>
        ) : null}
      </section>
      <section>
        <p className="font-display text-2xl font-black uppercase italic">{order.customerName}</p>
        {order.customerPhone ? <p className="text-sm text-muted">{order.customerPhone}</p> : null}
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-3">
              <div>
                <p className="font-semibold">{item.qty} × {item.name}</p>
                {item.addons.length > 0 ? <p className="text-sm text-muted">{item.addons.map((addon) => addon.label).join(' · ')}</p> : null}
              </div>
              <p className="font-display text-lg font-bold text-lime">{formatPrice(item.lineTotalInr)}</p>
            </li>
          ))}
        </ul>
        {order.notes ? <p className="mt-3 text-sm text-muted">{order.notes}</p> : null}
        <div className="mt-4 flex items-baseline justify-between">
          <span className="text-sm font-semibold uppercase tracking-eyebrow text-muted">{CHECKOUT_COPY.total}</span>
          <span className="font-display text-3xl font-black">{formatPrice(order.totalInr)}</span>
        </div>
        <Link href={ROUTES.display} className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold uppercase tracking-button text-neon">
          {CHECKOUT_COPY.liveBoard}
        </Link>
      </section>
    </div>
  );
}
