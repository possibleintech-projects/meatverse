import { ADMIN_COPY } from '@/constants/admin';
import { PAYMENT_METHOD } from '@/constants/orders';
import { cn } from '@/lib/utils/cn';
import type { PaymentMethod } from '@/types/checkout';

/** Cash or Online label shown on admin order cards and the revenue list. */
export function PaymentBadge({ method }: { method: PaymentMethod }) {
  const cash = method === PAYMENT_METHOD.cash;
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wide lg:text-[0.65rem]',
        cash ? 'bg-admin-amber-soft text-admin-amber-ink' : 'bg-admin-green-soft text-admin-green-ink',
      )}
    >
      {cash ? ADMIN_COPY.badgeCash : ADMIN_COPY.badgeOnline}
    </span>
  );
}
