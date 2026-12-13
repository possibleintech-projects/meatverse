'use client';

import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { ORDER_STATUS, POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import { cartStore } from '@/lib/checkout/cart-store';
import type { OrderView } from '@/types/checkout';

const SYNC_EVERY_MS = 5000;
const SYNC_MAX_ATTEMPTS = 24;

/**
 * Polls the customer's order. While payment is pending it also asks the server to
 * confirm with PhonePe, so the token appears even if the webhook is slow or missing.
 */
export function useOrderStatus(orderId: string) {
  const queryClient = useQueryClient();
  const syncState = useRef({ last: 0, attempts: 0 });
  const clearedCart = useRef(false);

  const query = useQuery({
    queryKey: QUERY_KEYS.order(orderId),
    queryFn: () => apiFetch<OrderView>(API.order(orderId)),
    staleTime: 0,
    refetchInterval: (state) => {
      const status = state.state.data?.status;
      return status === ORDER_STATUS.delivered || status === ORDER_STATUS.failed ? false : POLL_MS.orderStatus;
    },
  });

  const order = query.data;

  useEffect(() => {
    if (!order || order.status !== ORDER_STATUS.pendingPayment) return;
    const sync = syncState.current;
    const now = Date.now();
    if (sync.attempts >= SYNC_MAX_ATTEMPTS || now - sync.last < SYNC_EVERY_MS) return;
    sync.last = now;
    sync.attempts += 1;
    apiFetch(API.phonepeStatus, { method: 'POST', ...jsonBody({ orderId }) })
      .then(() => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.order(orderId) }))
      .catch(() => undefined);
  }, [order, orderId, queryClient]);

  useEffect(() => {
    if (order && order.tokenNumber !== null && !clearedCart.current) {
      clearedCart.current = true;
      cartStore.clear();
    }
  }, [order]);

  return query;
}
