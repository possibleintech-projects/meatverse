'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronUp, ShoppingBag, TicketCheck, X } from 'lucide-react';
import { TONE, TrackedOrder, type TrackState } from '@/components/checkout/TrackedOrder';
import { TRACK_ORDERS_COPY as COPY } from '@/constants/checkout-copy';
import { ORDER_STATUS } from '@/constants/orders';
import { ROUTES } from '@/constants/routes';
import { useCart } from '@/hooks/useCart';
import { cartStore } from '@/lib/checkout/cart-store';
import { formatPrice } from '@/lib/menu/format-price';
import { clearResumeOrder, deleteCartDraft, readResumeOrder, readTodayOrders, saveCartDraft, setResumeOrder, TODAY_ORDERS_CHANGED_EVENT, updateTodayOrderStatus, type TodayOrder } from '@/lib/orders/today-orders';
import { cn } from '@/lib/utils/cn';

const itemTotal = (order: TodayOrder) => order.items.reduce((sum, item) => sum + item.qty, 0);

/** What the floating pill says about the latest order: the next thing the customer should know or do. */
function pillText(latest: TodayOrder): { title: string; detail: string } {
  const detail = `${COPY.itemCount(itemTotal(latest))} · ${formatPrice(latest.totalInr)}`;
  if (latest.kind === 'draft') return { title: COPY.pillDraft, detail };
  if (latest.status === ORDER_STATUS.pendingPayment) return { title: COPY.pillPending, detail };
  if (latest.status === ORDER_STATUS.ready) return { title: COPY.pillReady, detail: COPY.orderCode(latest.id) };
  return { title: COPY.state[latest.status], detail: COPY.orderCode(latest.id) };
}

/** Floating tracker for orders placed on this device today: a pill that opens a list, each linking to live status. */
export function RecentOrderButton() {
  const router = useRouter();
  const pathname = usePathname();
  const { lines, count, totalInr } = useCart();
  const [orders, setOrders] = useState<TodayOrder[]>([]);
  const hadItems = useRef<boolean | null>(null);
  const [expanded, setExpanded] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const refresh = useCallback(() => setOrders(readTodayOrders()), []);
  const onStatus = useCallback((id: string, status: TrackState) => {
    if (status !== 'draft') updateTodayOrderStatus(id, status);
    setOrders((current) => current.map((order) => (order.id === id ? { ...order, status } : order)));
  }, []);
  const onContinue = useCallback(
    (order: TodayOrder) => {
      cartStore.restore(order.cartLines);
      // Pay that same order only while the cart still holds exactly its items; checkout re-checks this.
      if (order.kind === 'order' && order.status === ORDER_STATUS.pendingPayment) setResumeOrder(order.id, order.cartLines);
      else clearResumeOrder();
      router.push(ROUTES.checkout);
      setExpanded(false);
    },
    [router],
  );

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

  /*
   * The saved cart mirrors the live cart on every page, so it can never show dishes the cart no longer has.
   * Emptying the cart deletes it. (A fresh tab also starts empty: that is not "emptied", so the draft survives
   * there and can bring the cart back.) While the cart is being paid as an earlier unpaid order, no draft is kept.
   */
  useEffect(() => {
    const had = hadItems.current;
    hadItems.current = lines.length > 0;
    if (lines.length > 0) {
      if (!readResumeOrder(lines)) saveCartDraft(lines, totalInr);
    } else if (had) {
      deleteCartDraft();
    }
  }, [lines, totalInr]);

  // Close on a tap outside the tracker or Escape.
  useEffect(() => {
    if (!expanded) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !box.current?.contains(event.target as Node)) setExpanded(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [expanded]);

  // While the cart has items the cart bar already shows them, so the saved cart only appears when the cart is empty.
  const visible = count > 0 ? orders.filter((order) => order.kind !== 'draft') : orders;
  if (visible.length === 0) return null;
  const latest = visible[0];
  const latestState = latest.status;
  const ready = latestState === ORDER_STATUS.ready;
  const { title, detail } = pillText(latest);
  const cartBarVisible = count > 0 && pathname !== ROUTES.checkout;
  const Icon = latest.kind === 'draft' ? ShoppingBag : TicketCheck;

  return (
    <div ref={box} className={cn('fixed right-4 z-40 flex flex-col items-end sm:right-6', cartBarVisible ? 'bottom-24' : 'bottom-5')}>
      {expanded ? (
        <section
          aria-label={COPY.panelTitle}
          className="mb-3 flex max-h-[min(70dvh,34rem)] w-[min(calc(100vw-2rem),24rem)] flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
        >
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div>
              <h2 className="font-display text-base font-black uppercase italic leading-tight">{COPY.panelTitle}</h2>
              <p className="text-[11px] text-muted">{COPY.orderCount(visible.length)}</p>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label={COPY.close}
              className="inline-flex size-9 items-center justify-center rounded-full border border-line text-muted transition hover:border-neon hover:text-neon"
            >
              <X className="size-4" aria-hidden />
            </button>
          </header>
          <ul className="space-y-2.5 overflow-y-auto overscroll-contain p-3">
            {visible.map((order) => (
              <TrackedOrder key={order.id} order={order} onStatus={onStatus} onContinue={onContinue} />
            ))}
          </ul>
        </section>
      ) : null}
      <button
        type="button"
        onClick={() => setExpanded((open) => !open)}
        aria-expanded={expanded}
        aria-label={COPY.open}
        className={cn(
          'flex min-h-14 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full border py-2 pl-2 pr-4 text-left shadow-2xl transition',
          ready ? 'border-lime bg-lime text-background' : 'border-neon/40 bg-surface text-foreground hover:border-neon',
        )}
      >
        <span className={cn('relative flex size-10 shrink-0 items-center justify-center rounded-full', ready ? 'bg-background/15' : 'bg-neon-deep')}>
          <Icon className="size-4.5" aria-hidden />
          {TONE[latestState].pulse ? <span className="absolute -right-0.5 -top-0.5 size-3 animate-ping rounded-full bg-crumb motion-reduce:animate-none" aria-hidden /> : null}
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-bold">{title}</span>
          <span className={cn('block truncate text-[11px]', ready ? 'text-background/75' : 'text-muted')}>{detail}</span>
        </span>
        {visible.length > 1 ? (
          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', ready ? 'bg-background text-lime' : 'bg-line text-foreground')}>{COPY.moreOrders(visible.length - 1)}</span>
        ) : null}
        <ChevronUp className={cn('size-4 shrink-0 transition', expanded && 'rotate-180')} aria-hidden />
      </button>
    </div>
  );
}
