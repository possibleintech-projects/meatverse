'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TicketCheck } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { ORDER_STATUS, POLL_MS, RECENT_ORDER_STORAGE_KEY } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { ROUTES, orderStatusPath } from '@/constants/routes';
import { useCart } from '@/hooks/useCart';
import { apiFetch } from '@/lib/api/fetcher';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import type { OrderStatus, OrderView } from '@/types/checkout';

/** Nothing left to track once an order reaches one of these. */
const isFinished = (status?: OrderStatus) => status === ORDER_STATUS.delivered || status === ORDER_STATUS.failed;

/** Persistent shortcut to the latest order on this device and browser. */
export function RecentOrderButton() {
  const pathname = usePathname();
  const { count } = useCart();
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const orderId = window.localStorage.getItem(RECENT_ORDER_STORAGE_KEY);
      if (orderId) setOrderId(orderId);
    } catch {
      setOrderId(null);
    }
  }, []);

  const onOrderStatusPage = pathname.startsWith(`${ROUTES.order}/`);
  const order = useQuery({
    queryKey: orderId ? QUERY_KEYS.order(orderId) : ['orders', 'recent-order', 'none'],
    queryFn: () => apiFetch<OrderView>(API.order(orderId as string)),
    enabled: Boolean(orderId) && !onOrderStatusPage,
    staleTime: 0,
    refetchInterval: (query) => isFinished(query.state.data?.status) ? false : POLL_MS.orderStatus,
  });

  // A finished order, or one the server no longer knows (deleted, bad id), drops the shortcut.
  const orderGone = order.error instanceof Error && order.error.message === 'Order not found';
  const done = isFinished(order.data?.status) || orderGone;

  useEffect(() => {
    if (!done) return;
    try {
      window.localStorage.removeItem(RECENT_ORDER_STORAGE_KEY);
    } catch {
      // The in-memory state still hides the completed order shortcut.
    }
    setOrderId(null);
  }, [done]);

  if (!orderId || onOrderStatusPage || done) return null;

  const cartBarVisible = count > 0 && pathname !== ROUTES.checkout;

  return (
    <Link
      href={orderStatusPath(orderId)}
      className={cn(
        'fixed right-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full border border-neon/50 bg-background/95 px-4 text-sm font-bold text-foreground shadow-lg backdrop-blur transition hover:border-neon hover:bg-neon-deep',
        cartBarVisible ? 'bottom-24' : 'bottom-5',
      )}
    >
      <TicketCheck className="size-4" aria-hidden />
      {CHECKOUT_COPY.trackOrder}
    </Link>
  );
}
