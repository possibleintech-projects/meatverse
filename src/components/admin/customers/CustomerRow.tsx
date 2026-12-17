import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { CustomerAvatar } from '@/components/admin/customers/CustomerAvatar';
import { ADMIN_CUSTOMER_COPY } from '@/constants/admin-customers';
import { adminCustomerPath } from '@/constants/routes';
import { isRepeat } from '@/lib/admin/customer-stats';
import { formatPhone } from '@/lib/checkout/phone';
import { formatPrice } from '@/lib/menu/format-price';
import { formatIstDateTime, formatIstDaysAgo } from '@/lib/time/ist';
import { cn } from '@/lib/utils/cn';
import type { CustomerSummary } from '@/types/admin';

const COLUMNS = 'md:grid md:grid-cols-[minmax(0,1fr)_6rem_10rem_7rem_1.25rem] md:gap-4';

export function CustomerColumns() {
  const { customer, visits, lastOrder, spend } = ADMIN_CUSTOMER_COPY.columns;
  return (
    <div aria-hidden className={cn('hidden border-b border-admin-line bg-admin-soft px-4 py-2.5 text-xs font-semibold text-admin-muted', COLUMNS)}>
      <span>{customer}</span>
      <span>{visits}</span>
      <span>{lastOrder}</span>
      <span className="text-right">{spend}</span>
    </div>
  );
}

/** A table row from md; on phones, name and phone left, spend and visits right. */
export function CustomerRow({ customer }: { customer: CustomerSummary }) {
  const repeat = isRepeat(customer);
  const visits = ADMIN_CUSTOMER_COPY.visits(customer.visits);
  const daysAgo = formatIstDaysAgo(customer.lastOrderAt);
  return (
    <li>
      <Link href={adminCustomerPath(customer.phone)} className={cn('group flex items-center gap-3 px-3 py-3 transition hover:bg-admin-soft md:px-4', COLUMNS)}>
        <span className="flex min-w-0 flex-1 items-center gap-3">
          <CustomerAvatar name={customer.name} repeat={repeat} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold md:text-base">{customer.name}</span>
            <span className="block text-xs tabular-nums text-admin-muted md:text-sm">{formatPhone(customer.phone)}</span>
          </span>
        </span>
        <span className="hidden md:block">
          <span className={cn('text-sm', repeat ? 'rounded-full bg-admin-green-soft px-2.5 py-1 font-semibold text-admin-green-ink' : 'text-admin-muted')}>{visits}</span>
        </span>
        <span className="hidden md:block">
          <span className="block text-sm font-medium first-letter:uppercase">{daysAgo}</span>
          <span className="block text-xs text-admin-muted">{formatIstDateTime(customer.lastOrderAt)}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block font-display text-lg font-bold tabular-nums">{formatPrice(customer.spendInr)}</span>
          <span className="block text-xs text-admin-muted md:hidden">
            <span className={cn(repeat && 'font-semibold text-admin-green-ink')}>{visits}</span>, {daysAgo}
          </span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-admin-muted transition group-hover:text-admin-ink" aria-hidden />
      </Link>
    </li>
  );
}
