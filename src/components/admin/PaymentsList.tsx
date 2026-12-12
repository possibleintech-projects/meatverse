'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { OrderCard } from '@/components/admin/OrderCard';
import { ADMIN_COPY } from '@/constants/admin';
import { API } from '@/constants/api';
import { ORDER_STATUS, POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { matchesOrder } from '@/lib/admin/filter-orders';
import { apiFetch } from '@/lib/api/fetcher';
import { cn } from '@/lib/utils/cn';
import type { OrderView } from '@/types/checkout';

const TABS = [
  { id: ORDER_STATUS.pendingPayment, label: ADMIN_COPY.pendingTab },
  { id: ORDER_STATUS.failed, label: ADMIN_COPY.failedTab },
] as const;

/** Orders that never reached the kitchen: still awaiting payment, or failed. */
export function PaymentsList() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>(ORDER_STATUS.pendingPayment);
  const [query, setQuery] = useState('');
  const { data, isError } = useQuery({
    queryKey: QUERY_KEYS.adminOrders('payments'),
    queryFn: () => apiFetch<OrderView[]>(`${API.admin.orders}?view=payments`),
    refetchInterval: POLL_MS.adminLists,
  });
  const orders = (data ?? []).filter((order) => order.status === tab && matchesOrder(order, query));

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl font-black uppercase italic">{ADMIN_COPY.paymentsTitle}</h1>
      <div role="tablist" className="inline-flex rounded-full border border-admin-line bg-admin-soft p-1">
        {TABS.map((item) => {
          const count = (data ?? []).filter((order) => order.status === item.id).length;
          return (
            <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)} className={cn('min-h-10 rounded-full px-5 text-sm font-bold uppercase tracking-button transition', tab === item.id ? 'bg-admin-ink text-admin-bg' : 'text-admin-muted')}>
              {item.label} ({count})
            </button>
          );
        })}
      </div>
      <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_COPY.search} />
      {isError ? <p className="text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      {orders.length === 0 ? <p className="rounded-2xl border border-dashed border-admin-line p-6 text-center text-sm text-admin-muted">{ADMIN_COPY.noPayments}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} timeLabel="" time={order.createdAt} />
        ))}
      </div>
    </div>
  );
}
