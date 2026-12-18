'use client';

import { PageHeader } from '@/components/admin/PageHeader';
import { adminButton, adminPill } from '@/components/admin/menu/fields';
import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { BusyLabel } from '@/components/admin/BusyLabel';
import { OrderCard } from '@/components/admin/OrderCard';
import { ADMIN_COPY } from '@/constants/admin';
import { API } from '@/constants/api';
import { ORDER_STATUS, POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { usePaymentRecheck } from '@/hooks/usePaymentRecheck';
import { notifyError, notifySuccess } from '@/lib/admin/alerts';
import { matchesOrder } from '@/lib/admin/filter-orders';
import { apiFetch } from '@/lib/api/fetcher';
import { cn } from '@/lib/utils/cn';
import type { RecheckResult } from '@/types/admin';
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
  const recheck = usePaymentRecheck();
  const busyId = recheck.isPending ? (recheck.variables?.orderId ?? 'all') : null;

  const run = (orderId?: string) =>
    recheck.mutate(orderId ? { orderId } : {}, {
      onSuccess: (result: RecheckResult) => {
        if (!result) return;
        if ('outcome' in result) {
          const message = ADMIN_COPY.recheckOutcome[result.outcome];
          void (result.outcome === 'amount_mismatch' || result.outcome === 'error' ? notifyError(message) : notifySuccess(message));
        } else {
          void notifySuccess(ADMIN_COPY.recheckSummary(result.checked, result.paid, result.failed));
        }
      },
      onError: (error) => void notifyError(error.message),
    });

  return (
    <div className="space-y-4">
      <PageHeader title={ADMIN_COPY.paymentsTitle} description={ADMIN_COPY.pageSubtitles.payments} />
      <div role="tablist" className="inline-flex rounded-full border border-admin-line bg-admin-soft p-1">
        {TABS.map((item) => {
          const count = (data ?? []).filter((order) => order.status === item.id).length;
          return (
            <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)} className={cn(adminPill, tab === item.id ? 'bg-admin-ink text-admin-bg' : 'text-admin-muted')}>
              {item.label} ({count})
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => run()} disabled={busyId !== null} className={cn(adminButton, 'border border-admin-ink text-admin-ink hover:bg-admin-ink hover:text-admin-bg')}>
          <BusyLabel busy={busyId === 'all'} busyText={ADMIN_COPY.rechecking}>
            <RefreshCw className="size-4" aria-hidden />
            {ADMIN_COPY.recheckAll}
          </BusyLabel>
        </button>
        <p className="text-xs text-admin-muted md:text-sm">{ADMIN_COPY.recheckHint}</p>
      </div>
      <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_COPY.search} />
      {isError ? <p className="text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      {orders.length === 0 ? <p className="rounded-2xl border border-dashed border-admin-line p-6 text-center text-sm text-admin-muted">{ADMIN_COPY.noPayments}</p> : null}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 md:gap-2 lg:gap-3">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} timeLabel="" time={order.createdAt}>
            {order.status === ORDER_STATUS.pendingPayment ? (
              <button type="button" onClick={() => run(order.id)} disabled={busyId !== null} className={cn(adminButton, 'px-2 text-center leading-tight bg-admin-ink text-admin-bg hover:bg-neon-deep md:text-[0.65rem] lg:text-sm')}>
                <BusyLabel busy={busyId === order.id} busyText={ADMIN_COPY.rechecking}>
                  {ADMIN_COPY.recheck}
                </BusyLabel>
              </button>
            ) : null}
          </OrderCard>
        ))}
      </div>
    </div>
  );
}
