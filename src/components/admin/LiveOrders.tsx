'use client';

import { PageHeader } from '@/components/admin/PageHeader';
import { useMemo, useState, type ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, BellOff } from 'lucide-react';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { BusyLabel } from '@/components/admin/BusyLabel';
import { OrderCard } from '@/components/admin/OrderCard';
import { PrinterStatus } from '@/components/admin/print/PrinterStatus';
import { adminButton, adminPill } from '@/components/admin/menu/fields';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_BUSY } from '@/constants/admin-busy';
import { API } from '@/constants/api';
import { NEXT_KITCHEN_STATUS, ORDER_STATUS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useLiveOrders } from '@/hooks/useRangeOrders';
import { useNewOrderAlert } from '@/hooks/useNewOrderAlert';
import { confirmAction } from '@/lib/admin/alerts';
import { needsCashCollection } from '@/lib/admin/cash';
import { matchesOrder } from '@/lib/admin/filter-orders';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { OrderStatus, OrderView } from '@/types/checkout';

export function LiveOrders() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState('');
  const { data, isError } = useLiveOrders();
  const paidIds = useMemo(() => data?.filter((order) => order.status === ORDER_STATUS.paid).map((order) => order.id), [data]);
  const { soundOn, toggle } = useNewOrderAlert(paidIds);

  // Orders being moved right now. Several can run at once, so each card tracks its own.
  const [busyIds, setBusyIds] = useState<ReadonlySet<string>>(new Set());
  const advance = useMutation({
    mutationFn: ({ id, status, collectCash }: { id: string; status: OrderStatus; collectCash?: boolean }) =>
      apiFetch<OrderView>(API.admin.order(id), { method: 'PATCH', ...jsonBody({ status, collectCash }) }),
    // Returning the refetch keeps the button busy until the card has moved, so it cannot be tapped twice.
    onSuccess: () =>
      Promise.all([queryClient.invalidateQueries({ queryKey: QUERY_KEYS.orders }), queryClient.invalidateQueries({ queryKey: QUERY_KEYS.display })]),
  });

  const move = async (variables: { id: string; status: OrderStatus; collectCash?: boolean }) => {
    if (busyIds.has(variables.id)) return;
    setBusyIds((current) => new Set(current).add(variables.id));
    try {
      await advance.mutateAsync(variables);
    } catch {
      // Shown from advance.error below.
    } finally {
      setBusyIds((current) => {
        const next = new Set(current);
        next.delete(variables.id);
        return next;
      });
    }
  };

  const deliver = async (order: OrderView) => {
    if (needsCashCollection(order)) {
      const ok = await confirmAction({
        title: ADMIN_COPY.collectCashTitle,
        text: ADMIN_COPY.collectCashBody(formatPrice(order.totalInr)),
        confirmText: ADMIN_COPY.cashCollected,
      });
      if (!ok) return;
      void move({ id: order.id, status: ORDER_STATUS.delivered, collectCash: true });
      return;
    }
    void move({ id: order.id, status: ORDER_STATUS.delivered });
  };

  const orders = (data ?? []).filter((order) => matchesOrder(order, query));
  const byStatus = (status: OrderStatus) => orders.filter((order) => order.status === status);
  const columns = [
    { title: ADMIN_COPY.newOrders, list: byStatus(ORDER_STATUS.paid), action: ADMIN_COPY.markPreparing, busyText: ADMIN_BUSY.markPreparing },
    { title: ADMIN_COPY.preparing, list: byStatus(ORDER_STATUS.preparing), action: ADMIN_COPY.markReady, busyText: ADMIN_BUSY.markReady },
  ];
  const ready = byStatus(ORDER_STATUS.ready);
  const delivered = byStatus(ORDER_STATUS.delivered);

  return (
    <div className="space-y-4">
      <PageHeader
        title={ADMIN_COPY.liveTitle}
        description={ADMIN_COPY.pageSubtitles.live}
        actions={
          <>
            <PrinterStatus />
            <button type="button" onClick={toggle} aria-pressed={soundOn} title={soundOn ? ADMIN_COPY.soundMute : ADMIN_COPY.soundOff} className={cn(adminPill, 'inline-flex items-center gap-2 border', soundOn ? 'border-neon-deep text-neon-deep' : 'border-admin-line text-admin-muted')}>
              {soundOn ? <Bell className="size-4" aria-hidden /> : <BellOff className="size-4" aria-hidden />}
              {soundOn ? ADMIN_COPY.soundOn : ADMIN_COPY.soundOff}
            </button>
          </>
        }
      />
      <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_COPY.search} />
      {isError ? <p className="text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      {advance.isError ? <p role="alert" className="text-sm text-neon-deep">{advance.error.message}</p> : null}
      <div className="grid gap-4 md:grid-cols-2 md:gap-3 lg:gap-5">
        {columns.map((column) => (
          <KitchenSection key={column.title} title={column.title} count={column.list.length} empty={ADMIN_COPY.noLive}>
            <div className="grid gap-2 lg:gap-3">
              {column.list.map((order) => {
                const next = NEXT_KITCHEN_STATUS[order.status];
                const busy = busyIds.has(order.id);
                return (
                  <OrderCard key={order.id} order={order} layout="row" highlight={order.status === ORDER_STATUS.paid} timeOnly printable>
                    {next ? (
                      <button type="button" disabled={busy} onClick={() => void move({ id: order.id, status: next })} className={cn(adminButton, 'gap-1.5 px-2 md:whitespace-nowrap text-center leading-tight text-admin-bg md:text-[0.65rem] lg:text-sm', next === ORDER_STATUS.ready ? 'bg-admin-green-ink hover:opacity-90' : 'bg-neon-deep hover:bg-neon')}>
                        <BusyLabel busy={busy} busyText={column.busyText}>
                          {column.action}
                        </BusyLabel>
                      </button>
                    ) : null}
                  </OrderCard>
                );
              })}
            </div>
          </KitchenSection>
        ))}
      </div>
      <KitchenSection title={ADMIN_COPY.readyToday} count={ready.length} empty={ADMIN_COPY.noReady} tone="text-admin-green-ink">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 md:gap-2 lg:gap-3 xl:grid-cols-5">
          {ready.map((order) => {
            const busy = busyIds.has(order.id);
            return (
              <OrderCard key={order.id} order={order} timeLabel={ADMIN_COPY.readyAt} time={order.readyAt} timeOnly printable>
                <button type="button" disabled={busy} onClick={() => void deliver(order)} className={cn(adminButton, 'bg-admin-green-ink px-2 text-center text-admin-bg hover:opacity-90')}>
                  <BusyLabel busy={busy} busyText={ADMIN_BUSY.markDelivered}>
                    {ADMIN_COPY.markDelivered}
                  </BusyLabel>
                </button>
              </OrderCard>
            );
          })}
        </div>
      </KitchenSection>
      <KitchenSection title={ADMIN_COPY.deliveredToday} count={delivered.length} empty={ADMIN_COPY.noDelivered} tone="text-admin-muted">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 md:gap-2 lg:gap-3 xl:grid-cols-5">
          {delivered.map((order) => (
            <OrderCard key={order.id} order={order} timeOnly printable />
          ))}
        </div>
      </KitchenSection>
    </div>
  );
}

function KitchenSection({ title, count, empty, tone = 'text-neon-deep', children }: { title: string; count: number; empty: string; tone?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="min-w-0">
      <h2 className="mb-2 text-xs font-semibold text-admin-muted md:mb-3 md:text-sm">
        {title} <span className={tone}>({count})</span>
      </h2>
      {count === 0 ? <p className="rounded-2xl border border-dashed border-admin-line p-4 text-center text-xs text-admin-muted md:p-6 md:text-sm">{empty}</p> : children}
    </section>
  );
}
