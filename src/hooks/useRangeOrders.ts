'use client';

import { useQuery } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch } from '@/lib/api/fetcher';
import type { RevenueSummary } from '@/types/admin';
import type { OrderView } from '@/types/checkout';

export type DayRange = { from: string; to: string };

const rangeQuery = (view: string, range: DayRange) => `${API.admin.orders}?view=${view}&from=${range.from}&to=${range.to}`;

/** Ready orders by ready time (revenue). Shared cache with the Revenue page. */
export function useRevenueOrders(range: DayRange) {
  return useQuery({
    queryKey: QUERY_KEYS.revenue(range.from, range.to),
    queryFn: () => apiFetch<RevenueSummary>(rangeQuery('revenue', range)),
    refetchInterval: POLL_MS.adminLists,
  });
}

/** Every order created in the range, any status (payments + order funnel). */
export function useOverviewOrders(range: DayRange) {
  return useQuery({
    queryKey: QUERY_KEYS.overview(range.from, range.to),
    queryFn: () => apiFetch<OrderView[]>(rangeQuery('overview', range)),
    refetchInterval: POLL_MS.adminLists,
  });
}

/** Kitchen queue + today's ready and delivered orders. Shared cache with Live orders. */
export function useLiveOrders() {
  return useQuery({
    queryKey: QUERY_KEYS.adminOrders('live'),
    queryFn: () => apiFetch<OrderView[]>(`${API.admin.orders}?view=live`),
    refetchInterval: POLL_MS.adminLive,
    // Keep polling while the tab is hidden, so the new-order chime still sounds from another tab.
    refetchIntervalInBackground: true,
    staleTime: 0,
  });
}
