'use client';

import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import type { RecheckResult } from '@/types/admin';

const AUTO_RECHECK_MS = 2 * 60_000;

/** Manual recheck (one order or all unpaid) and a quiet background recheck while any admin page is open. */
export function usePaymentRecheck({ auto = false }: { auto?: boolean } = {}) {
  const queryClient = useQueryClient();
  const recheck = useMutation({
    mutationFn: (body: { orderId?: string; auto?: boolean }) => apiFetch<RecheckResult>(API.admin.recheckPayments, { method: 'POST', ...jsonBody(body) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.orders }),
  });
  const { mutate } = recheck;

  useEffect(() => {
    if (!auto) return;
    const run = () => mutate({ auto: true });
    run();
    const timer = window.setInterval(run, AUTO_RECHECK_MS);
    return () => window.clearInterval(timer);
  }, [auto, mutate]);

  return recheck;
}
