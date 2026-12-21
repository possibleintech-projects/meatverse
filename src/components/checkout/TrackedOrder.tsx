'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Clock3 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { TRACK_ORDERS_COPY as COPY } from '@/constants/checkout-copy';
import { ORDER_STATUS, POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { orderStatusPath } from '@/constants/routes';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import { formatPrice } from '@/lib/menu/format-price';
import { saveTodayOrder, type TodayOrder } from '@/lib/orders/today-orders';
import { cn } from '@/lib/utils/cn';
import type { OrderView } from '@/types/checkout';

export type TrackState = TodayOrder['status'];

/** Colour per state: chip text/border, and the dot. Active states (placed, preparing) pulse. */
export const TONE: Record<TrackState, { chip: string; dot: string; pulse?: boolean }> = {
  draft: { chip: 'border-crumb/40 text-crumb', dot: 'bg-crumb' },
  pending_payment: { chip: 'border-crumb/40 text-crumb', dot: 'bg-crumb' },
  paid: { chip: 'border-teal/40 text-teal', dot: 'bg-teal', pulse: true },
  preparing: { chip: 'border-crumb/40 text-crumb', dot: 'bg-crumb', pulse: true },
  ready: { chip: 'border-lime bg-lime text-background', dot: 'bg-background' },
  delivered: { chip: 'border-line text-muted', dot: 'bg-muted' },
  failed: { chip: 'border-neon/50 text-neon', dot: 'bg-neon' },
};

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function StateChip({ state }: { state: TrackState }) {
  const tone = TONE[state];
  return (
    <span className={cn('inline-flex min-h-6 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-bold uppercase tracking-button', tone.chip)}>
      <span className="relative flex size-1.5">
        {tone.pulse ? <span className={cn('absolute inline-flex size-full animate-ping rounded-full opacity-75 motion-reduce:animate-none', tone.dot)} /> : null}
        <span className={cn('relative inline-flex size-1.5 rounded-full', tone.dot)} />
      </span>
      {COPY.state[state]}
    </span>
  );
}

const actionButton = 'inline-flex min-h-10 shrink-0 items-center justify-center gap-1 rounded-full px-4 text-xs font-bold uppercase tracking-button transition disabled:opacity-60';

/** One saved order or cart. Orders poll their live status; the card's action matches what the customer can do next. */
export function TrackedOrder({ order, onStatus, onContinue }: { order: TodayOrder; onStatus: (id: string, status: TrackState) => void; onContinue: (order: TodayOrder) => void }) {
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
  const token = live.data?.tokenNumber ?? null;
  const shown = items.slice(0, 2);
  const hidden = items.length - shown.length;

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
    } catch {
      setActionError(COPY.resumeFailed);
      setBusy(false);
    }
  };

  let action: React.ReactNode;
  if (order.kind === 'draft') {
    action = (
      <button type="button" onClick={() => onContinue(order)} className={cn(actionButton, 'bg-neon-deep text-foreground hover:bg-neon')}>
        {COPY.continue}
        <ChevronRight className="size-3.5" aria-hidden />
      </button>
    );
  } else if (status === ORDER_STATUS.pendingPayment) {
    action = (
      <button
        type="button"
        disabled={busy}
        onClick={() => (order.paymentRedirectUrl ? void resumePayment() : onContinue({ ...order, status }))}
        className={cn(actionButton, 'bg-neon-deep text-foreground hover:bg-neon')}
      >
        {busy ? COPY.openingPayment : COPY.payNow}
      </button>
    );
  } else if (status === ORDER_STATUS.failed) {
    action = (
      <button type="button" onClick={() => onContinue({ ...order, status })} className={cn(actionButton, 'bg-neon-deep text-foreground hover:bg-neon')}>
        {COPY.tryAgain}
      </button>
    );
  } else {
    action = (
      <Link href={orderStatusPath(order.id)} className={cn(actionButton, 'border border-line text-foreground hover:border-neon hover:text-neon')}>
        {COPY.viewStatus}
        <ChevronRight className="size-3.5" aria-hidden />
      </Link>
    );
  }

  const heading = order.kind === 'draft' ? COPY.savedCart : token !== null ? COPY.token(token) : COPY.orderCode(order.id);

  return (
    <li className={cn('rounded-2xl border bg-background p-3.5', status === ORDER_STATUS.ready ? 'border-lime/60' : 'border-line')}>
      <div className="flex items-center justify-between gap-2">
        <StateChip state={status} />
        <span className="flex items-center gap-1 text-[11px] text-muted">
          <Clock3 className="size-3" aria-hidden />
          {timeOf(order.createdAt)}
        </span>
      </div>
      <p className={cn('mt-2.5 font-display text-lg font-black uppercase italic leading-none', token !== null ? 'text-lime' : 'text-foreground')}>{heading}</p>
      <ul className="mt-2 space-y-0.5 text-xs text-muted">
        {shown.map((item) => (
          <li key={item.id} className="truncate">
            <span className="font-semibold text-foreground">{item.qty} ×</span> {item.name}
          </li>
        ))}
        {hidden > 0 ? <li>{COPY.moreItems(hidden)}</li> : null}
      </ul>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
        <span className="font-display text-xl font-black text-lime">{formatPrice(total)}</span>
        {action}
      </div>
      {live.isError ? <p className="mt-2 text-[10px] text-muted">{COPY.offline}</p> : null}
      {actionError ? (
        <p role="alert" className="mt-2 text-xs text-neon">
          {actionError}
        </p>
      ) : null}
    </li>
  );
}
