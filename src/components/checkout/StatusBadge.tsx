import { ORDER_STATUS_LABEL } from '@/constants/orders';
import { cn } from '@/lib/utils/cn';
import type { OrderStatus } from '@/types/checkout';

const TONE: Record<OrderStatus, string> = {
  pending_payment: 'border-muted text-muted',
  paid: 'border-teal text-teal',
  preparing: 'border-crumb text-crumb',
  ready: 'border-lime bg-lime text-background',
  delivered: 'border-teal text-teal',
  failed: 'border-neon text-neon',
};

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span className={cn('inline-flex min-h-8 items-center rounded-full border px-3 text-xs font-bold uppercase tracking-button', TONE[status], className)}>
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}
