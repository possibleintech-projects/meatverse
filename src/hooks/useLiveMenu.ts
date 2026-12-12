'use client';

import { useQuery } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { POLL_MS, STALE_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch } from '@/lib/api/fetcher';
import type { PublicMenu } from '@/types/menu';

/**
 * Active menu, polled so dishes switched off (or repriced) in admin update on open pages.
 * Seeded from the server render; every caller shares one poll through the query key.
 */
export function useLiveMenu(initial?: PublicMenu, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.menu,
    queryFn: () => apiFetch<PublicMenu>(API.menu),
    initialData: initial,
    initialDataUpdatedAt: 0,
    staleTime: STALE_MS.menu,
    refetchInterval: POLL_MS.menu,
    enabled,
  });
}
