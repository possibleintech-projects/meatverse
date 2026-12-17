'use client';

import { useState } from 'react';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { PaymentBadge } from '@/components/admin/PaymentBadge';
import { ChartCard } from '@/components/admin/revenue/ChartCard';
import { ADMIN_COPY } from '@/constants/admin';
import { matchesOrder } from '@/lib/admin/filter-orders';
import { formatPrice } from '@/lib/menu/format-price';
import { formatIstDateTime } from '@/lib/time/ist';
import type { OrderView } from '@/types/checkout';

/** Searchable list of the paid orders behind the numbers. */
export function RevenueOrders({ orders }: { orders: OrderView[] }) {
  const [query, setQuery] = useState('');
  const shown = orders.filter((order) => matchesOrder(order, query));
  const total = shown.reduce((sum, order) => sum + order.totalInr, 0);

  return (
    <ChartCard title={ADMIN_COPY.revenueOrdersList} aside={`${ADMIN_COPY.ordersCount(shown.length)} · ${formatPrice(total)}`}>
      <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_COPY.search} />
      {shown.length === 0 ? <p className="py-6 text-center text-sm text-admin-muted">{ADMIN_COPY.noRevenue}</p> : null}
      <ul className="mt-2 divide-y divide-admin-line">
        {shown.map((order) => (
          <li key={order.id} className="flex items-center gap-3 py-2 md:gap-4 md:py-2.5">
            <span className="w-10 shrink-0 font-display text-lg font-black tabular-nums md:w-14 md:text-2xl">#{order.tokenNumber}</span>
            <div className="min-w-0 flex-1">
              <p className="flex min-w-0 items-center gap-1.5 truncate text-sm font-semibold">
                <span className="truncate">{order.customerName}</span>
                <PaymentBadge method={order.paymentMethod} />
              </p>
              <p className="truncate text-[0.7rem] text-admin-muted md:text-xs">{order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-display text-base font-bold md:text-lg">{formatPrice(order.totalInr)}</p>
              <p className="text-[0.65rem] text-admin-muted md:text-xs">{formatIstDateTime(order.paidAt)}</p>
            </div>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
