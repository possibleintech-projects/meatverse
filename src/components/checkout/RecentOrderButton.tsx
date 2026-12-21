'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronUp, Clock3, TicketCheck } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { StatusBadge } from '@/components/checkout/StatusBadge';
import { API } from '@/constants/api';
import { ORDER_STATUS, POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { ROUTES, orderStatusPath } from '@/constants/routes';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import { readTodayOrders, RESUME_ORDER_STORAGE_KEY, saveTodayOrder, TODAY_ORDERS_CHANGED_EVENT, updateTodayOrderStatus, type TodayOrder } from '@/lib/orders/today-orders';
import { formatPrice } from '@/lib/menu/format-price';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils/cn';
import type { OrderView } from '@/types/checkout';
import { cartStore } from '@/lib/checkout/cart-store';

function TrackedOrder({ order, onStatus, onContinue }: { order: TodayOrder; onStatus: (id: string, status: TodayOrder['status']) => void; onContinue: (order: TodayOrder) => void }) {
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const live = useQuery({
    queryKey: QUERY_KEYS.order(order.id),
    queryFn: () => apiFetch<OrderView>(API.order(order.id)),
    enabled: order.kind === 'order',
    refetchInterval: (query) => {
      const status = query.state.data?.status ?? order.status;
      return status === ORDER_STATUS.delivered || status === ORDER_STATUS.failed ? false : POLL_MS.orderStatus;
    },
  });
  useEffect(() => {
    if (!live.data) return;
    saveTodayOrder(live.data);
    onStatus(order.id, live.data.status);
  }, [live.data, onStatus, order.id]);
  const status = live.data?.status ?? order.status;
  const total = live.data?.totalInr ?? order.totalInr;
  const items = live.data?.items ?? order.items;

  const resumePayment = async () => {
    if (order.paymentRedirectUrl) {
      window.location.assign(order.paymentRedirectUrl);
      return;
    }
    setBusy(true);
    setActionError('');
    try {
      const payment = await apiFetch<{ redirectUrl: string }>(API.phonepePay, { method: 'POST', ...jsonBody({ orderId: order.id }) });
      window.location.assign(payment.redirectUrl);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Payment could not be resumed. Open live status for the latest update.');
    } finally {
      setBusy(false);
    }
  };
  const continueOrder = () => {
    if (status === ORDER_STATUS.pendingPayment && order.paymentRedirectUrl) void resumePayment();
    else onContinue({ ...order, status });
  };
  const details = (
    <div className="block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-neon">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {order.kind === 'order' ? <><p className="text-[10px] font-semibold uppercase tracking-eyebrow text-muted">Order ID</p><p className="mt-0.5 break-all text-xs font-medium tabular-nums text-muted">{order.id}</p></> : <p className="text-xs font-semibold uppercase tracking-eyebrow text-muted">Unfinished checkout</p>}
          {live.data?.tokenNumber !== null && live.data?.tokenNumber !== undefined ? <p className="mt-1 text-xs font-bold uppercase tracking-button text-lime">Token #{live.data.tokenNumber}</p> : null}
        </div>
        {status === 'draft' ? <span className="inline-flex min-h-7 shrink-0 items-center rounded-full border border-crumb/50 px-2 text-[10px] font-bold uppercase tracking-button text-crumb">Draft</span> : status === ORDER_STATUS.pendingPayment ? <span className="inline-flex min-h-7 shrink-0 items-center rounded-full border border-crumb/50 px-2 text-[10px] font-bold uppercase tracking-button text-crumb">Payment pending</span> : <StatusBadge status={status} className="min-h-7 shrink-0 px-2 text-[10px]" />}
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs text-foreground">{items.map((item) => `${item.qty} × ${item.name}`).join(', ')}</p>
          <p className="mt-1 flex items-center gap-1 text-[10px] text-muted"><Clock3 className="size-3" aria-hidden />{new Date(order.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p>
        </div>
        <span className="shrink-0 text-sm font-bold text-lime">{formatPrice(total)}</span>
      </div>
      {live.isError ? <p className="mt-2 text-[10px] text-muted">Showing the last saved status</p> : null}
    </div>
  );
  const className = 'block rounded-xl border border-line bg-background/70 p-3';
  const action = order.kind === 'draft'
    ? <button type="button" onClick={() => onContinue(order)} className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-full bg-neon-deep px-4 text-xs font-bold uppercase tracking-button transition hover:bg-neon">Continue order</button>
    : status === ORDER_STATUS.pendingPayment || status === ORDER_STATUS.failed
      ? <button type="button" disabled={busy} onClick={continueOrder} className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-full bg-neon-deep px-4 text-xs font-bold uppercase tracking-button transition hover:bg-neon disabled:opacity-60">{busy ? 'Opening payment…' : status === ORDER_STATUS.pendingPayment ? 'Complete payment' : 'Retry with these items'}</button>
      : null;
  return <article className={className}>{order.kind === 'order' ? <Link href={orderStatusPath(order.id)}>{details}</Link> : details}{action}{actionError ? <p role="alert" className="mt-2 text-xs text-neon">{actionError}</p> : null}</article>;
}

/** Floating customer tracker; each saved order links to the existing live status page. */
export function RecentOrderButton() {
  const router = useRouter();
  const pathname = usePathname();
  const { count } = useCart();
  const [orders, setOrders] = useState<TodayOrder[]>([]);
  const [expanded, setExpanded] = useState(false);
  const refresh = useCallback(() => setOrders(readTodayOrders()), []);
  const onStatus = useCallback((id: string, status: TodayOrder['status']) => {
    if (status !== 'draft') updateTodayOrderStatus(id, status);
    setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order));
  }, []);
  const onContinue = useCallback((order: TodayOrder) => {
    cartStore.restore(order.cartLines);
    try {
      if (order.kind === 'order' && order.status === ORDER_STATUS.pendingPayment) window.localStorage.setItem(RESUME_ORDER_STORAGE_KEY, order.id);
      else window.localStorage.removeItem(RESUME_ORDER_STORAGE_KEY);
    } catch { /* Keep navigation available when browser storage is blocked. */ }
    router.push(ROUTES.checkout);
    setExpanded(false);
  }, [router]);

  useEffect(() => {
    const initial = window.setTimeout(refresh, 0);
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key?.includes('todays-orders')) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(TODAY_ORDERS_CHANGED_EVENT, refresh);
    const timer = window.setInterval(refresh, 30_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(TODAY_ORDERS_CHANGED_EVENT, refresh);
    };
  }, [refresh]);

  if (orders.length === 0) return null;
  const latest = orders[0];
  const cartBarVisible = count > 0 && pathname !== ROUTES.checkout;

  return (
    <div className={cn('fixed right-4 z-40 sm:right-6', cartBarVisible ? 'bottom-24' : 'bottom-5')}>
      {expanded ? (
        <div className="mb-3 max-h-[min(65dvh,30rem)] w-[min(calc(100vw-2rem),25rem)] overflow-y-auto rounded-2xl border border-line bg-surface/95 p-3 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            <div><p className="font-display text-sm font-black uppercase italic">Track orders</p><p className="text-[10px] text-muted">{orders.length} order{orders.length === 1 ? '' : 's'} today</p></div>
            <button type="button" onClick={() => setExpanded(false)} className="inline-flex size-9 items-center justify-center rounded-full border border-line text-muted transition hover:border-neon hover:text-neon" aria-label="Collapse tracked orders"><ChevronUp className="size-4" aria-hidden /></button>
          </div>
          <div className="space-y-2">{orders.map((order) => <TrackedOrder key={order.id} order={order} onStatus={onStatus} onContinue={onContinue} />)}</div>
        </div>
      ) : null}
      <div className="flex min-h-12 items-stretch overflow-hidden rounded-full border border-neon/50 bg-background/95 text-sm font-bold text-foreground shadow-lg backdrop-blur">
        {latest.kind === 'order' ? <Link href={orderStatusPath(latest.id)} className="inline-flex min-h-12 items-center gap-2 px-4" aria-label={`Track order ${latest.id}`}>
          <TicketCheck className="size-4 shrink-0" aria-hidden />
          <span>Track order</span>
          {latest.status === 'draft' ? <span className="rounded-full border border-crumb/50 px-2 py-1 text-[10px] font-bold uppercase tracking-button text-crumb">Draft</span> : latest.status === ORDER_STATUS.pendingPayment ? <span className="rounded-full border border-crumb/50 px-2 py-1 text-[10px] font-bold uppercase tracking-button text-crumb">Payment pending</span> : <StatusBadge status={latest.status} className="min-h-7 px-2 text-[10px]" />}
        </Link> : <button type="button" onClick={() => setExpanded((open) => !open)} className="inline-flex min-h-12 items-center gap-2 px-4"><TicketCheck className="size-4 shrink-0" aria-hidden /><span>Track order</span><span className="rounded-full border border-crumb/50 px-2 py-1 text-[10px] font-bold uppercase tracking-button text-crumb">Draft</span></button>}
        <button type="button" onClick={() => setExpanded((open) => !open)} aria-expanded={expanded} aria-label={expanded ? 'Collapse tracked orders' : 'Show all tracked orders'} className="inline-flex min-h-12 items-center border-l border-neon/30 px-3 text-neon"><ChevronUp className={`size-4 transition ${expanded ? '' : 'rotate-180'}`} aria-hidden /></button>
      </div>
    </div>
  );
}
