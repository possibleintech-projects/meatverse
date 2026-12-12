import type { ReactNode } from 'react';
import { ADMIN_COPY } from '@/constants/admin';
import { ORDER_STATUS_LABEL } from '@/constants/orders';
import { formatPrice } from '@/lib/menu/format-price';
import { formatIstDateTime } from '@/lib/time/ist';
import { cn } from '@/lib/utils/cn';
import type { OrderView } from '@/types/checkout';

type OrderCardProps = {
  order: OrderView;
  highlight?: boolean;
  timeLabel?: string;
  time?: string | null;
  children?: ReactNode;
};

export function OrderCard({ order, highlight = false, timeLabel = ADMIN_COPY.paidAt, time, children }: OrderCardProps) {
  return (
    <article className={cn('flex flex-col rounded-2xl border bg-admin-bg p-4 shadow-sm', highlight ? 'border-neon-deep ring-2 ring-neon/30' : 'border-admin-line')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.65rem] font-bold uppercase tracking-eyebrow text-admin-muted">{ADMIN_COPY.token}</p>
          <p className="font-display text-5xl font-black leading-none tabular-nums text-admin-ink">{order.tokenNumber ?? '—'}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold uppercase tracking-button text-neon-deep">{ORDER_STATUS_LABEL[order.status]}</p>
          <p className="mt-1 text-xs text-admin-muted">
            {timeLabel} {formatIstDateTime(time ?? order.paidAt ?? order.createdAt)}
          </p>
        </div>
      </div>
      <p className="mt-3 font-semibold">
        {order.customerName}
        {order.customerPhone ? <span className="ml-2 text-sm font-normal text-admin-muted">{order.customerPhone}</span> : null}
      </p>
      <ul className="mt-2 space-y-1 border-t border-admin-line pt-2">
        {order.items.map((item) => (
          <li key={item.id} className="text-sm">
            <span className="font-bold">{item.qty}×</span> {item.name}
            <span className="text-admin-muted"> · {item.categoryName}</span>
            {item.addons.length > 0 ? <span className="block pl-5 text-xs font-semibold text-neon-deep">+ {item.addons.map((addon) => addon.label).join(', ')}</span> : null}
          </li>
        ))}
      </ul>
      {order.notes ? <p className="mt-2 rounded-lg bg-admin-soft p-2 text-sm italic">{order.notes}</p> : null}
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="font-display text-xl font-bold">{formatPrice(order.totalInr)}</p>
        {children}
      </div>
    </article>
  );
}
