import { Minus, Plus } from 'lucide-react';
import { COPY } from '@/constants/copy';
import { ORDER_LIMITS } from '@/constants/order';
import { cn } from '@/lib/utils/cn';

type QtyStepperProps = {
  name: string;
  value: number;
  onChange: (next: number) => void;
  size?: 'sm' | 'md';
};

const buttonClass =
  'inline-flex items-center justify-center text-foreground transition hover:bg-neon-deep/60 active:bg-neon-deep disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent';

export function QtyStepper({ name, value, onChange, size = 'md' }: QtyStepperProps) {
  const button = cn(buttonClass, size === 'sm' ? 'size-9' : 'size-11');
  return (
    <span
      role="group"
      aria-label={`${COPY.bulkQty}: ${name}`}
      className="inline-flex shrink-0 items-center overflow-hidden rounded-full border border-neon bg-background"
    >
      <button type="button" className={button} onClick={() => onChange(value - 1)} aria-label={`${COPY.bulkDecrease}: ${name}`}>
        <Minus className="size-4" aria-hidden />
      </button>
      <output className={cn('text-center font-bold tabular-nums', size === 'sm' ? 'min-w-6 text-xs' : 'min-w-9 text-sm')} aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={button}
        onClick={() => onChange(value + 1)}
        disabled={value >= ORDER_LIMITS.maxQty}
        aria-label={`${COPY.bulkIncrease}: ${name}`}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </span>
  );
}
