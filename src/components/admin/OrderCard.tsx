import type { ReactNode } from 'react';
import { Banknote, ChevronDown } from 'lucide-react';
import { PaymentBadge } from '@/components/admin/PaymentBadge';
import { PrintButtons } from '@/components/admin/print/PrintButtons';
import { ADMIN_COPY } from '@/constants/admin';
import { ORDER_STATUS, ORDER_STATUS_LABEL } from '@/constants/orders';
import { needsCashCollection } from '@/lib/admin/cash';
import { formatPrice } from '@/lib/menu/format-price';
import { formatIstDateTime, formatIstTime } from '@/lib/time/ist';
import { cn } from '@/lib/utils/cn';
import type { OrderView } from '@/types/checkout';

type OrderCardProps = {
  order: OrderView;
  /** row = wide, one per line (kitchen queue); tile = square grid card (ready, payments). */
  layout?: 'row' | 'tile';
  highlight?: boolean;
  timeLabel?: string;
  time?: string | null;
  /** Live screens are always today: show just the time. */
  timeOnly?: boolean;
  /** Show Print bill / Print KOT (live screens). */
  printable?: boolean;
  children?: ReactNode;
};

const tokenLabel = 'text-[0.65rem] font-semibold text-admin-muted';
const statusText = 'text-[0.65rem] font-semibold lg:text-xs';

/** Status word colour: waiting = amber, cooking = red, ready = green. */
const STATUS_TONE: Partial<Record<OrderView['status'], string>> = {
  paid: 'text-admin-amber-ink',
  preparing: 'text-neon-deep',
  ready: 'text-admin-green-ink',
};
const statusClass = (status: OrderView['status']) => cn(statusText, STATUS_TONE[status] ?? 'text-admin-muted');

function Dishes({ order }: { order: OrderView }) {
  const count = order.items.reduce((sum, item) => sum + item.qty, 0);
  return (
    <details className="group">
      <summary className="flex min-h-8 cursor-pointer list-none items-center gap-1.5 text-[0.7rem] font-semibold text-admin-ink lg:text-xs [&::-webkit-details-marker]:hidden">
        {ADMIN_COPY.dishCount(count)}
        <ChevronDown className="size-3.5 shrink-0 text-admin-muted transition group-open:rotate-180" aria-hidden />
      </summary>
      <ul className="space-y-0.5 pb-1">
        {order.items.map((item) => (
          <li key={item.id} className="text-[0.7rem] leading-snug lg:text-xs">
            <span className="font-bold">{item.qty}×</span> {item.name}
            <span className="text-admin-muted"> · {item.categoryName}</span>
            {item.addons.length > 0 ? <span className="block pl-4 font-semibold text-neon-deep">+ {item.addons.map((addon) => addon.label).join(', ')}</span> : null}
          </li>
        ))}
      </ul>
    </details>
  );
}

function Notes({ notes }: { notes: string | null }) {
  return notes ? <p className="mt-1 rounded-md bg-admin-soft px-1.5 py-0.5 text-[0.65rem] italic lg:text-xs">{notes}</p> : null;
}

/** Hard-to-miss reminder on a ready cash order that has not been paid: what to collect, before it leaves the counter. */
function CollectCash({ order }: { order: OrderView }) {
  if (order.status !== ORDER_STATUS.ready || !needsCashCollection(order)) return null;
  return (
    <div role="note" className="mt-2 flex items-center gap-2 rounded-xl border-2 border-admin-amber bg-admin-amber-soft px-2 py-2 text-admin-amber-ink md:gap-2.5 md:px-2.5 lg:gap-3 lg:px-3 lg:py-2.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-admin-amber text-admin-bg md:size-9 lg:size-10">
        <Banknote className="size-4 md:size-5" aria-hidden />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-sm font-bold lg:text-base">
          {ADMIN_COPY.collectCash} <span className="font-display text-lg tabular-nums lg:text-xl">{formatPrice(order.totalInr)}</span>
        </span>
        <span className="block text-[0.7rem] font-medium lg:text-xs">{ADMIN_COPY.collectCashHint}</span>
      </span>
    </div>
  );
}

export function OrderCard({ order, layout = 'tile', highlight = false, timeLabel = ADMIN_COPY.paidAt, time, timeOnly = false, printable = false, children }: OrderCardProps) {
  const at = time ?? order.paidAt ?? order.createdAt;
  const when = `${timeLabel} ${timeOnly ? formatIstTime(at) : formatIstDateTime(at)}`.trim();
  const frame = cn('min-w-0 rounded-xl border bg-admin-bg shadow-sm lg:rounded-2xl', highlight ? 'border-neon-deep ring-2 ring-neon/30' : order.status === 'ready' ? 'border-admin-green/50 border-t-4 border-t-lime' : 'border-admin-line');

  if (layout === 'row') {
    return (
      <article className={cn(frame, 'flex items-stretch gap-2.5 p-2.5 lg:gap-4 lg:p-3')}>
        <div className="flex w-12 shrink-0 flex-col items-center justify-center border-r border-admin-line pr-2.5 lg:w-16 lg:pr-4">
          <p className={tokenLabel}>{ADMIN_COPY.token}</p>
          <p className="font-display text-3xl font-black leading-none tabular-nums lg:text-4xl">{order.tokenNumber ?? '—'}</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-1.5 truncate text-xs font-semibold lg:text-sm">
            <span className="truncate">{order.customerName}</span>
            <PaymentBadge method={order.paymentMethod} />
            {order.customerPhone ? <span className="truncate font-normal text-admin-muted">{order.customerPhone}</span> : null}
          </p>
          <p className="truncate text-[0.6rem] text-admin-muted lg:text-xs">
            <span className={statusClass(order.status)}>{ORDER_STATUS_LABEL[order.status]}</span> · {when}
          </p>
          <Dishes order={order} />
          <Notes notes={order.notes} />
          <CollectCash order={order} />
          {printable ? (
            <div className="mt-1.5 max-w-80">
              <PrintButtons order={order} size="sm" />
            </div>
          ) : null}
        </div>
        <div className="flex w-28 shrink-0 flex-col items-end justify-between gap-1.5 lg:w-40">
          <p className="font-display text-base font-bold lg:text-xl">{formatPrice(order.totalInr)}</p>
          {children ? <div className="w-full [&>*]:w-full">{children}</div> : null}
        </div>
      </article>
    );
  }

  return (
    <article className={cn(frame, 'flex h-full flex-col p-2 md:p-2.5 lg:p-3')}>
      <div className="flex items-start justify-between gap-1.5">
        <div>
          <p className={tokenLabel}>{ADMIN_COPY.token}</p>
          <p className="font-display text-3xl font-black leading-none tabular-nums lg:text-4xl">{order.tokenNumber ?? '—'}</p>
        </div>
        <div className="min-w-0 text-right">
          <p className={statusClass(order.status)}>{ORDER_STATUS_LABEL[order.status]}</p>
          <p className="mt-0.5 whitespace-nowrap text-[0.55rem] text-admin-muted lg:text-[0.65rem]">{when}</p>
        </div>
      </div>
      <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs font-semibold lg:text-sm">
        <span className="truncate">{order.customerName}</span>
        <PaymentBadge method={order.paymentMethod} />
      </p>
      {order.customerPhone ? <p className="truncate text-[0.65rem] text-admin-muted lg:text-xs">{order.customerPhone}</p> : null}
      <div className="mt-1.5 border-t border-admin-line pt-1">
        <Dishes order={order} />
      </div>
      <Notes notes={order.notes} />
      <CollectCash order={order} />
      <div className="mt-auto pt-1.5">
        <p className="font-display text-base font-bold lg:text-lg">{formatPrice(order.totalInr)}</p>
        {children ? <div className="mt-1 [&>*]:w-full">{children}</div> : null}
        {printable ? (
          <div className="mt-1.5">
            <PrintButtons order={order} size="sm" />
          </div>
        ) : null}
      </div>
    </article>
  );
}
