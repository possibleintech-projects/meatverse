import { PaymentBadge } from '@/components/admin/PaymentBadge';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_CUSTOMER_COPY } from '@/constants/admin-customers';
import { ORDER_STATUS_LABEL } from '@/constants/orders';
import { needsCashCollection } from '@/lib/admin/cash';
import { TONE, type Tone } from '@/lib/admin/tones';
import { formatPrice } from '@/lib/menu/format-price';
import { formatIstDateTime } from '@/lib/time/ist';
import { cn } from '@/lib/utils/cn';
import type { OrderStatus, OrderView } from '@/types/checkout';

const STATUS_TONE: Record<OrderStatus, Tone> = {
  pending_payment: 'ink',
  paid: 'amber',
  preparing: 'red',
  ready: 'green',
  delivered: 'green',
  failed: 'ink',
};

const pill = 'rounded-full px-2 py-0.5 text-xs font-semibold';

/** One past order as a receipt: when and how it ended, each dish with its price, then the total. */
export function CustomerOrder({ order }: { order: OrderView }) {
  const status = TONE[STATUS_TONE[order.status]];
  return (
    <li className="overflow-hidden rounded-2xl border border-admin-line bg-admin-bg shadow-sm">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-admin-line px-3 py-2.5 md:px-4">
        <h3 className="text-sm font-semibold md:text-base">{formatIstDateTime(order.createdAt)}</h3>
        {order.tokenNumber ? (
          <p className="text-xs text-admin-muted md:text-sm">
            {ADMIN_COPY.token} {order.tokenNumber}
          </p>
        ) : null}
        <p className="ml-auto flex flex-wrap items-center gap-1.5">
          <PaymentBadge method={order.paymentMethod} />
          {needsCashCollection(order) ? <span className={cn(pill, TONE.amber.soft, TONE.amber.text)}>{ADMIN_CUSTOMER_COPY.cashDue}</span> : null}
          <span className={cn(pill, status.soft, status.text)}>{ORDER_STATUS_LABEL[order.status]}</span>
        </p>
      </div>
      <ul className="space-y-1.5 px-3 py-3 md:px-4">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-baseline gap-3 text-sm">
            <span className="w-7 shrink-0 font-bold tabular-nums">{item.qty}×</span>
            <span className="min-w-0 flex-1">
              {item.name} <span className="text-xs text-admin-muted">{item.categoryName}</span>
              {item.addons.length > 0 ? <span className="block text-xs font-semibold text-neon-deep">+ {item.addons.map((addon) => addon.label).join(', ')}</span> : null}
            </span>
            <span className="shrink-0 tabular-nums text-admin-muted">{formatPrice(item.lineTotalInr)}</span>
          </li>
        ))}
      </ul>
      {order.notes ? <p className="mx-3 mb-3 rounded-lg bg-admin-soft px-3 py-2 text-sm md:mx-4">{order.notes}</p> : null}
      <p className="flex items-baseline justify-between border-t border-dashed border-admin-line px-3 py-2.5 md:px-4">
        <span className="text-sm text-admin-muted">{ADMIN_COPY.cashTotal}</span>
        <span className="font-display text-xl font-bold tabular-nums">{formatPrice(order.totalInr)}</span>
      </p>
    </li>
  );
}
