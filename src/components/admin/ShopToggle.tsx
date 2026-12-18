'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Toggle } from '@/components/admin/Toggle';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_BUSY } from '@/constants/admin-busy';
import { API } from '@/constants/api';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import { cn } from '@/lib/utils/cn';
import type { ShopState } from '@/types/checkout';

export function ShopToggle() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: QUERY_KEYS.shop, queryFn: () => apiFetch<ShopState>(API.admin.shop) });
  const mutation = useMutation({
    mutationFn: (isOpen: boolean) => apiFetch<ShopState>(API.admin.shop, { method: 'PATCH', ...jsonBody({ isOpen }) }),
    onSuccess: (state) => {
      queryClient.setQueryData(QUERY_KEYS.shop, state);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.shop });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.orders });
    },
  });
  const isOpen = mutation.isPending ? Boolean(mutation.variables) : Boolean(data?.isOpen);

  return (
    <div className={cn('inline-flex min-h-9 items-center gap-2 rounded-full border pl-2.5 pr-1 md:min-h-10 md:gap-3 md:pl-3', isOpen ? 'border-admin-green/40 bg-admin-green-soft' : 'border-admin-line bg-admin-soft')}>
      <span aria-live="polite" className={cn('inline-flex items-center gap-1.5 text-xs font-semibold md:text-sm', isOpen ? 'text-admin-green-ink' : 'text-admin-muted')}>
        {mutation.isPending ? <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
        {mutation.isPending ? (isOpen ? ADMIN_BUSY.opening : ADMIN_BUSY.closing) : isOpen ? ADMIN_COPY.shopOpen : ADMIN_COPY.shopClosed}
      </span>
      <Toggle checked={isOpen} disabled={!data || mutation.isPending} label={ADMIN_COPY.shopOpen} onChange={(next) => mutation.mutate(next)} />
    </div>
  );
}
