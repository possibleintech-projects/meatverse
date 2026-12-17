import Image from 'next/image';
import { Minus, Plus, UtensilsCrossed } from 'lucide-react';
import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';

type CashDishTileProps = {
  name: string;
  /** Dish photo, or its category photo. Empty when neither is set. */
  photo: string;
  priceInr: number;
  qty: number;
  onAdd: () => void;
  onRemove: () => void;
};

const round = 'absolute inline-flex size-9 items-center justify-center rounded-full shadow-md pointer-coarse:size-11';

/** The whole tile adds one. The minus button stays in the far corner, so a quick second tap never lands on it. */
export function CashDishTile({ name, photo, priceInr, qty, onAdd, onRemove }: CashDishTileProps) {
  const price = formatPrice(priceInr);
  const picked = qty > 0;
  return (
    <li className="relative">
      <button
        type="button"
        onClick={onAdd}
        aria-label={ADMIN_CASH_COPY.tileLabel(name, price, qty)}
        className={cn(
          'flex h-full w-full touch-manipulation flex-col overflow-hidden rounded-xl border text-left transition active:scale-[0.98] motion-reduce:active:scale-100',
          picked ? 'border-neon-deep bg-admin-red-soft ring-1 ring-neon-deep' : 'border-admin-line bg-admin-bg hover:border-admin-ink',
        )}
      >
        <span className="relative block aspect-[3/2] w-full shrink-0 bg-admin-soft">
          {photo ? <Image src={photo} alt="" fill sizes="240px" className="object-cover" /> : <UtensilsCrossed className="absolute inset-0 m-auto size-6 text-admin-muted" aria-hidden />}
          <span className={cn(round, 'bottom-2 right-2', picked ? 'bg-neon-deep text-base font-bold tabular-nums text-admin-bg' : 'bg-admin-bg text-admin-ink')}>
            {picked ? qty : <Plus className="size-4" aria-hidden />}
          </span>
        </span>
        <span className="flex flex-1 flex-col justify-between gap-1 p-2.5">
          <span className="text-sm font-semibold leading-snug">{name}</span>
          <span className="font-display text-lg font-bold leading-none">{price}</span>
        </span>
      </button>
      {/* Same box as the photo, so the button lines up with the count. Only the button takes taps. */}
      {picked ? (
        <span className="pointer-events-none absolute inset-x-0 top-0 aspect-[3/2]">
          <button
            type="button"
            onClick={onRemove}
            aria-label={ADMIN_CASH_COPY.decrease(name)}
            className={cn(round, 'pointer-events-auto bottom-2 left-2 touch-manipulation bg-admin-bg text-neon-deep transition hover:bg-neon-deep hover:text-admin-bg')}
          >
            <Minus className="size-4" aria-hidden />
          </button>
        </span>
      ) : null}
    </li>
  );
}
