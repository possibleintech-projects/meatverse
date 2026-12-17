import { Phone } from 'lucide-react';
import { CustomerAvatar } from '@/components/admin/customers/CustomerAvatar';
import { adminButton } from '@/components/admin/menu/fields';
import { ADMIN_CUSTOMER_COPY } from '@/constants/admin-customers';
import { averagePaidOrder, isRepeat, usualDishes } from '@/lib/admin/customer-stats';
import { formatPhone } from '@/lib/checkout/phone';
import { formatPrice } from '@/lib/menu/format-price';
import { formatIstDateTime } from '@/lib/time/ist';
import { cn } from '@/lib/utils/cn';
import type { CustomerDetail } from '@/types/admin';

/** Who they are, what they are worth and what they usually order. */
export function CustomerProfile({ customer }: { customer: CustomerDetail }) {
  const average = averagePaidOrder(customer.orders);
  const dishes = usualDishes(customer.orders);
  const facts = [
    { label: ADMIN_CUSTOMER_COPY.averagePaid, value: average === null ? null : formatPrice(average) },
    { label: ADMIN_CUSTOMER_COPY.lastOrder, value: formatIstDateTime(customer.lastOrderAt) },
    { label: ADMIN_CUSTOMER_COPY.firstOrder, value: isRepeat(customer) ? formatIstDateTime(customer.orders.at(-1)?.createdAt ?? null) : null },
  ].filter((fact) => fact.value);

  return (
    <section aria-label={customer.name} className="divide-y divide-admin-line rounded-2xl border border-admin-line bg-admin-bg shadow-sm">
      <div className="p-4">
        <div className="flex items-center gap-3">
          <CustomerAvatar name={customer.name} repeat={isRepeat(customer)} size="lg" />
          <div className="min-w-0">
            <h1 className="break-words text-xl font-bold leading-tight tracking-tight md:text-2xl">{customer.name}</h1>
            <p className="mt-0.5 text-sm tabular-nums text-admin-muted">{formatPhone(customer.phone)}</p>
          </div>
        </div>
        <a href={`tel:+91${customer.phone}`} className={cn(adminButton, 'mt-4 w-full border border-admin-ink text-admin-ink hover:bg-admin-ink hover:text-admin-bg')}>
          <Phone className="size-4" aria-hidden />
          {ADMIN_CUSTOMER_COPY.call}
        </a>
      </div>
      <div className="p-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-display text-3xl font-bold leading-none tabular-nums">{formatPrice(customer.spendInr)}</p>
          <p className={cn('text-sm font-semibold', isRepeat(customer) ? 'text-admin-green-ink' : 'text-admin-muted')}>{ADMIN_CUSTOMER_COPY.visits(customer.visits)}</p>
        </div>
        <p className="mt-1 text-xs text-admin-muted">{ADMIN_CUSTOMER_COPY.paidSpend}</p>
        <dl className="mt-4 space-y-2 text-sm">
          {facts.map((fact) => (
            <div key={fact.label} className="flex justify-between gap-3">
              <dt className="text-admin-muted">{fact.label}</dt>
              <dd className="text-right font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {dishes.length > 0 ? (
        <div className="p-4">
          <h2 className="text-sm font-semibold">{ADMIN_CUSTOMER_COPY.usualDishes}</h2>
          <ul className="mt-2 space-y-2">
            {dishes.map((dish) => (
              <li key={dish.key} className="flex items-baseline gap-3 text-sm">
                <span className="w-7 shrink-0 font-bold tabular-nums">{dish.qty}×</span>
                <span className="min-w-0">
                  {dish.name} <span className="text-xs text-admin-muted">{dish.categoryName}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
