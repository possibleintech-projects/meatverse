import { Store } from 'lucide-react';
import { OrderButton } from '@/components/shared/OrderButton';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';

export function ShopClosedNotice() {
  return (
    <div role="status" className="flex flex-col gap-4 rounded-2xl border border-neon/40 bg-neon-deep/10 p-5 md:flex-row md:items-center md:justify-between">
      <div className="flex gap-3">
        <Store className="mt-0.5 size-5 shrink-0 text-neon" aria-hidden />
        <div>
          <p className="font-display text-xl font-black uppercase italic">{CHECKOUT_COPY.shopClosedTitle}</p>
          <p className="mt-1 text-sm text-muted">{CHECKOUT_COPY.shopClosedBody}</p>
        </div>
      </div>
      <OrderButton variant="outline" label={CHECKOUT_COPY.bulkLabel} className="shrink-0" />
    </div>
  );
}
