'use client';

import { ChevronRight } from 'lucide-react';
import posthog from 'posthog-js';
import { useBulkOrder } from '@/components/order/BulkOrderProvider';
import { ORDER_LABEL } from '@/constants/nav';
import { cn } from '@/lib/utils/cn';
import type { OrderButtonProps } from '@/types/components';

export function OrderButton({ withChevron = false, variant = 'solid', size = 'md', onBeforeOpen, className, label }: OrderButtonProps & { label?: string }) {
  const { open } = useBulkOrder();

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => {
        posthog.capture('bulk_order_opened');
        onBeforeOpen?.();
        open();
      }}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full font-bold uppercase tracking-button text-foreground transition duration-300',
        size === 'lg' ? 'min-h-12 px-6 text-sm md:min-h-14 md:px-8 md:text-base' : 'px-4 text-xs sm:px-5 sm:text-sm',
        variant === 'solid'
          ? 'bg-neon-deep glow-neon hover:-translate-y-0.5 hover:bg-neon'
          : 'neon-outline bg-background/60 hover:bg-neon-deep',
        className,
      )}
    >
      {label ?? ORDER_LABEL}
      {withChevron ? <ChevronRight className="size-4" aria-hidden /> : null}
    </button>
  );
}
