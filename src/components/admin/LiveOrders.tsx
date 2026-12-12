'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, BellOff } from 'lucide-react';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { OrderCard } from '@/components/admin/OrderCard';
import { ADMIN_COPY } from '@/constants/admin';
import { API } from '@/constants/api';
import { NEXT_KITCHEN_STATUS, ORDER_STATUS, POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useNewOrderAlert } from '@/hooks/useNewOrderAlert';
import { matchesOrder } from '@/lib/admin/filter-orders';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import { cn } from '@/lib/utils/cn';
import type { OrderStatus, OrderView } from '@/types/checkout';

export function LiveOrders() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState('');
  const { data, isError } = useQuery({
    queryKey: QUERY_KEYS.adminOrders('live'),
    queryFn: () => apiFetch<OrderView[]>(`${API.admin.orders}?view=live`),
    refetchInterval: POLL_MS.adminLive,
    staleTime: 0,
  });
  const paidIds = useMemo(() => data?.filter((order) => order.status === ORDER_STATUS.paid).map((order) => order.id), [data]);
  const { soundOn, enable } = useNewOrderAlert(paidIds);

  const advance = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      apiFetch<OrderView>(API.admin.order(id), { method: 'PATCH', ...jsonBody({ status }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.orders });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.display });
    },
  });

  const orders = (data ?? []).filter((order) => matchesOrder(order, query));
  const columns = [
    { title: ADMIN_COPY.newOrders, list: orders.filter((order) => order.status === ORDER_STATUS.paid), action: ADMIN_COPY.markPreparing },
    { title: ADMIN_COPY.preparing, list: orders.filter((order) => order.status === ORDER_STATUS.preparing), action: ADMIN_COPY.markReady },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-black uppercase italic">{ADMIN_COPY.liveTitle}</h1>
        <button type="button" onClick={enable} className={cn('inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-bold uppercase tracking-button', soundOn ? 'border-neon-deep text-neon-deep' : 'border-admin-line text-admin-muted')}>
          {soundOn ? <Bell className="size-4" aria-hidden /> : <BellOff className="size-4" aria-hidden />}
          {soundOn ? ADMIN_COPY.soundOn : ADMIN_COPY.soundOff}
        </button>
      </div>
      <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_COPY.search} />
      {isError ? <p className="text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      {advance.isError ? <p role="alert" className="text-sm text-neon-deep">{advance.error.message}</p> : null}
      <div className="grid gap-6 lg:grid-cols-2">
        {columns.map((column) => (
          <section key={column.title} aria-label={column.title}>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-eyebrow text-admin-muted">
              {column.title} <span className="text-neon-deep">({column.list.length})</span>
            </h2>
            {column.list.length === 0 ? <p className="rounded-2xl border border-dashed border-admin-line p-6 text-center text-sm text-admin-muted">{ADMIN_COPY.noLive}</p> : null}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {column.list.map((order) => {
                const next = NEXT_KITCHEN_STATUS[order.status];
                const busy = advance.isPending && advance.variables?.id === order.id;
                return (
                  <OrderCard key={order.id} order={order} highlight={order.status === ORDER_STATUS.paid}>
                    {next ? (
                      <button type="button" disabled={busy} onClick={() => advance.mutate({ id: order.id, status: next })} className="inline-flex min-h-12 items-center rounded-full bg-neon-deep px-5 text-sm font-bold uppercase tracking-button text-admin-bg transition hover:bg-neon disabled:opacity-50">
                        {column.action}
                      </button>
                    ) : null}
                  </OrderCard>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
