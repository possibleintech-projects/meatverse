'use client';

import { adminTitle } from '@/components/admin/menu/fields';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { RevenueRange } from '@/components/admin/RevenueRange';
import { ADMIN_COPY } from '@/constants/admin';
import { API } from '@/constants/api';
import { POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { matchesOrder } from '@/lib/admin/filter-orders';
import { apiFetch } from '@/lib/api/fetcher';
import { formatPrice } from '@/lib/menu/format-price';
import { formatIstDateTime, presetRange } from '@/lib/time/ist';
import type { RevenueSummary } from '@/types/admin';

export function RevenueView() {
  const [range, setRange] = useState(() => presetRange('today'));
  const [query, setQuery] = useState('');
  const { data, isError, isPending } = useQuery({
    queryKey: QUERY_KEYS.revenue(range.from, range.to),
    queryFn: () => apiFetch<RevenueSummary>(`${API.admin.orders}?view=revenue&from=${range.from}&to=${range.to}`),
    refetchInterval: POLL_MS.adminLists,
  });
  const orders = (data?.orders ?? []).filter((order) => matchesOrder(order, query));
  const filteredTotal = orders.reduce((sum, order) => sum + order.totalInr, 0);

  return (
    <div className="space-y-4">
      <h1 className={adminTitle}>{ADMIN_COPY.revenueTitle}</h1>
      <RevenueRange value={range} onChange={setRange} />
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-admin-ink p-4 text-admin-bg">
          <p className="text-xs font-bold uppercase tracking-eyebrow opacity-70">{ADMIN_COPY.revenueTotal}</p>
          <p className="font-display text-4xl font-black">{formatPrice(query ? filteredTotal : (data?.totalInr ?? 0))}</p>
        </div>
        <div className="rounded-2xl border border-admin-line p-4">
          <p className="text-xs font-bold uppercase tracking-eyebrow text-admin-muted">{ADMIN_COPY.revenueOrders}</p>
          <p className="font-display text-4xl font-black">{query ? orders.length : (data?.count ?? 0)}</p>
        </div>
      </div>
      <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_COPY.search} />
      {isError ? <p className="text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      {!isPending && orders.length === 0 ? <p className="rounded-2xl border border-dashed border-admin-line p-6 text-center text-sm text-admin-muted">{ADMIN_COPY.noRevenue}</p> : null}
      <ul className="divide-y divide-admin-line overflow-hidden rounded-2xl border border-admin-line">
        {orders.map((order) => (
          <li key={order.id} className="flex items-center gap-4 p-3">
            <span className="w-14 font-display text-2xl font-black tabular-nums">#{order.tokenNumber}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{order.customerName}</p>
              <p className="truncate text-xs text-admin-muted">{order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}</p>
            </div>
            <div className="text-right">
              <p className="font-display text-lg font-bold">{formatPrice(order.totalInr)}</p>
              <p className="text-xs text-admin-muted">{formatIstDateTime(order.readyAt)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
