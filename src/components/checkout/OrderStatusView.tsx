'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { StatusBadge } from '@/components/checkout/StatusBadge';
import { TokenBoard } from '@/components/display/TokenBoard';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { ORDER_STATUS } from '@/constants/orders';
import { ROUTES } from '@/constants/routes';
import { useDisplayBoard } from '@/hooks/useDisplayBoard';
import { useOrderStatus } from '@/hooks/useOrderStatus';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { OrderStatus } from '@/types/checkout';
import { saveTodayOrder } from '@/lib/orders/today-orders';

const STATUS_BODY: Partial<Record<OrderStatus, string>> = {
  paid: CHECKOUT_COPY.paidBody,
  preparing: CHECKOUT_COPY.preparingBody,
  ready: CHECKOUT_COPY.readyBody,
  delivered: CHECKOUT_COPY.deliveredBody,
  failed: CHECKOUT_COPY.failedBody,
};

/** Your token → live Preparing / Ready lists (yours ringed) → order details. */
export function OrderStatusView({ orderId }: { orderId: string }) {
  const { data: order, isPending, isError } = useOrderStatus(orderId);
  const { data: board } = useDisplayBoard();

  useEffect(() => {
    if (order) saveTodayOrder(order);
  }, [order]);

  if (isPending) return <p className="text-sm text-muted" aria-live="polite">{CHECKOUT_COPY.statusLoading}</p>;
  if (isError || !order) return <p className="text-sm text-neon">{CHECKOUT_COPY.statusNotFound}</p>;

  const isReady = order.status === ORDER_STATUS.ready;
  const hasToken = order.tokenNumber !== null && order.status !== ORDER_STATUS.delivered;

  return (
    <div className="mx-auto max-w-2xl space-y-4 md:space-y-6">
      <section aria-live="polite" className={cn('flex flex-col items-center rounded-2xl border px-4 py-5 text-center md:rounded-3xl md:py-8', isReady ? 'border-lime glow-neon' : 'border-neon/40')}>
        <p className="text-[0.625rem] font-semibold uppercase tracking-eyebrow text-lime md:text-xs">{CHECKOUT_COPY.statusEyebrow}</p>
        <p className={cn('font-display font-black italic leading-none tabular-nums', hasToken ? 'text-7xl md:text-9xl' : 'mt-2 text-xl md:text-2xl', isReady ? 'text-lime' : 'text-foreground')}>
          {hasToken ? order.tokenNumber : order.status === ORDER_STATUS.failed || order.status === ORDER_STATUS.delivered ? CHECKOUT_COPY.displayEmpty : CHECKOUT_COPY.tokenPending}
        </p>
        <StatusBadge status={order.status} className="mt-3" />
        {STATUS_BODY[order.status] ? <p className="mt-2 max-w-xs text-xs text-muted md:text-sm">{STATUS_BODY[order.status]}</p> : null}
        {order.status === ORDER_STATUS.failed ? (
          <Link href={ROUTES.checkout} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-neon-deep px-5 text-sm font-bold uppercase tracking-button">
            {CHECKOUT_COPY.tryAgain}
          </Link>
        ) : null}
      </section>

      {hasToken ? <TokenBoard board={board} variant="compact" highlight={order.tokenNumber} /> : null}

      <section className="rounded-2xl border border-line bg-surface/60 p-4">
        <p className="mb-3 break-all border-b border-line pb-3 text-xs text-muted"><span className="font-semibold uppercase tracking-eyebrow">Order ID · </span>{order.id}</p>
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate font-display text-xl font-black uppercase italic md:text-2xl">{order.customerName}</p>
          {order.customerPhone ? <p className="shrink-0 text-xs text-muted md:text-sm">{order.customerPhone}</p> : null}
        </div>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{item.qty} × {item.name}</p>
                {item.addons.length > 0 ? <p className="text-xs text-muted">{item.addons.map((addon) => addon.label).join(' · ')}</p> : null}
              </div>
              <p className="shrink-0 font-display text-base font-bold text-lime">{formatPrice(item.lineTotalInr)}</p>
            </li>
          ))}
        </ul>
        {order.notes ? <p className="mt-2 text-xs text-muted">{order.notes}</p> : null}
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-xs font-semibold uppercase tracking-eyebrow text-muted">{CHECKOUT_COPY.total}</span>
          <span className="font-display text-2xl font-black md:text-3xl">{formatPrice(order.totalInr)}</span>
        </div>
      </section>
    </div>
  );
}
