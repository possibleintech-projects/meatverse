'use client';

import { useQuery } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch } from '@/lib/api/fetcher';
import type { DisplayBoard } from '@/types/checkout';

/** Preparing / Ready tokens, polled every two seconds. Shared by /display and the token page. */
export function useDisplayBoard() {
  return useQuery({
    queryKey: QUERY_KEYS.display,
    queryFn: () => apiFetch<DisplayBoard>(API.display),
    refetchInterval: POLL_MS.display,
    staleTime: 0,
  });
}
