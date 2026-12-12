'use client';

import { useQuery } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { POLL_MS, STALE_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch } from '@/lib/api/fetcher';
import type { ShopState } from '@/types/checkout';

/** Live shop open/closed state. Seeded from the server render, refreshed in the background. */
export function useShop(initial?: ShopState) {
  return useQuery({
    queryKey: QUERY_KEYS.shop,
    queryFn: () => apiFetch<ShopState>(API.shop),
    initialData: initial,
    // Server value may be up to a minute old (ISR), so refetch on mount.
    initialDataUpdatedAt: 0,
    staleTime: STALE_MS.shop,
    refetchInterval: POLL_MS.shop,
  });
}
