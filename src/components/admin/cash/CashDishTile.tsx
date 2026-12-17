import { Minus, Plus } from 'lucide-react';
import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';

type CashDishTileProps = {
  name: string;
  priceInr: number;
  qty: number;
  onAdd: () => void;
  onRemove: () => void;
};

/** The whole tile adds one. The minus button stays in the far corner, so a quick second tap never lands on it. */
export function CashDishTile({ name, priceInr, qty, onAdd, onRemove }: CashDishTileProps) {
  const price = formatPrice(priceInr);
  const picked = qty > 0;
  return (
    <li className="relative">
      <button
        type="button"
        onClick={onAdd}
        aria-label={ADMIN_CASH_COPY.tileLabel(name, price, qty)}
        className={cn(
          'flex h-full min-h-24 w-full touch-manipulation flex-col justify-between gap-2 rounded-xl border p-3 text-left transition active:scale-[0.98] motion-reduce:active:scale-100',
          picked ? 'border-neon-deep bg-admin-red-soft' : 'border-admin-line bg-admin-bg hover:border-admin-ink',
        )}
      >
        <span>
          <span className="block text-sm font-semibold leading-snug">{name}</span>
          <span className="mt-1 block font-display text-lg font-bold leading-none">{price}</span>
        </span>
        <span className="flex w-full justify-end">
          <span className={cn('inline-flex size-9 items-center justify-center rounded-full pointer-coarse:size-11', picked ? 'bg-neon-deep text-base font-bold tabular-nums text-admin-bg' : 'bg-admin-soft text-admin-ink')}>
            {picked ? qty : <Plus className="size-4" aria-hidden />}
          </span>
        </span>
      </button>
      {picked ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={ADMIN_CASH_COPY.decrease(name)}
          className="absolute bottom-3 left-3 inline-flex size-9 pointer-coarse:size-11 touch-manipulation items-center justify-center rounded-full border border-neon-deep bg-admin-bg text-neon-deep transition hover:bg-neon-deep hover:text-admin-bg"
        >
          <Minus className="size-4" aria-hidden />
        </button>
      ) : null}
    </li>
  );
}
