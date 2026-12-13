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
import type { OrderView } from '@/types/checkout';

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
    refetchInterval: (query) => query.state.data?.status === ORDER_STATUS.delivered ? false : POLL_MS.orderStatus,
  });

  useEffect(() => {
    if (order.data?.status !== ORDER_STATUS.delivered) return;
    try {
      window.localStorage.removeItem(RECENT_ORDER_STORAGE_KEY);
    } catch {
      // The in-memory state still hides the completed order shortcut.
    }
    setOrderId(null);
  }, [order.data?.status]);

  if (!orderId || onOrderStatusPage || order.data?.status === ORDER_STATUS.delivered) return null;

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
