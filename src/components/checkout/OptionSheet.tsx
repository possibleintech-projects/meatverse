'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { QtyStepper } from '@/components/order/QtyStepper';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { COPY } from '@/constants/copy';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { MenuItem } from '@/types/menu';

type OptionSheetProps = {
  item: MenuItem;
  categoryName: string;
  options: readonly MenuItem[];
  onAdd: (qty: number, optionIds: string[]) => void;
  onClose: () => void;
};

/** Pick add-ons and modifiers for one dish, then add it to the cart. */
export function OptionSheet({ item, categoryName, options, onAdd, onClose }: OptionSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [qty, setQty] = useState(1);
  const [picked, setPicked] = useState<string[]>([]);
  const unit = item.priceInr + options.filter((option) => picked.includes(option.id)).reduce((sum, option) => sum + option.priceInr, 0);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const toggle = (id: string) => setPicked((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="option-sheet-title"
      className="m-0 mt-auto w-full max-w-none rounded-t-3xl border border-neon/30 bg-surface p-0 text-foreground md:m-auto md:max-w-lg md:rounded-3xl"
    >
      <div className="flex items-start justify-between gap-3 border-b border-line p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{categoryName}</p>
          <h2 id="option-sheet-title" className="font-display text-2xl font-black uppercase italic">{item.name}</h2>
          {item.note ? <p className="mt-1 text-sm text-muted">{item.note}</p> : null}
        </div>
        <button type="button" onClick={() => ref.current?.close()} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line">
          <X className="size-4" aria-hidden />
          <span className="sr-only">{COPY.closeMenu}</span>
        </button>
      </div>
      <fieldset className="max-h-[50vh] overflow-y-auto p-5">
        <legend className="sr-only">{CHECKOUT_COPY.options}</legend>
        <ul className="space-y-2">
          {options.map((option) => {
            const on = picked.includes(option.id);
            return (
              <li key={option.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(option.id)}
                  className={cn('flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border px-4 text-left transition', on ? 'border-neon bg-neon-deep/15' : 'border-line hover:border-neon/50')}
                >
                  <span className="inline-flex items-center gap-3">
                    <span className={cn('inline-flex size-5 items-center justify-center rounded-md border', on ? 'border-neon bg-neon-deep' : 'border-muted')}>
                      {on ? <Check className="size-3.5" aria-hidden /> : null}
                    </span>
                    <span className="text-sm font-semibold">{option.name}</span>
                  </span>
                  <span className="text-sm font-semibold text-lime">{option.priceInr > 0 ? `+${formatPrice(option.priceInr)}` : ''}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <div className="flex items-center gap-3 border-t border-line p-5">
        <QtyStepper name={item.name} value={qty} onChange={(next) => setQty(Math.max(1, next))} />
        <button
          type="button"
          onClick={() => {
            onAdd(qty, picked);
            ref.current?.close();
          }}
          className="inline-flex min-h-12 flex-1 items-center justify-between gap-2 rounded-full bg-neon-deep px-5 text-sm font-bold uppercase tracking-button glow-neon transition hover:bg-neon"
        >
          {CHECKOUT_COPY.addToCart}
          <span className="font-display text-lg">{formatPrice(unit * qty)}</span>
        </button>
      </div>
    </dialog>
  );
}
