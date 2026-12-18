import { Check, Minus, Plus, Trash2 } from 'lucide-react';
import { lineTotal, type CashDraftLine } from '@/components/admin/cash/cash-line';
import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import { CHECKOUT_LIMITS } from '@/constants/orders';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { AddonRow } from '@/types/db';

type CashTicketLineProps = {
  line: CashDraftLine;
  options: AddonRow[];
  onQty: (qty: number) => void;
  onToggleAddon: (addonId: string) => void;
};

const stepButton = 'inline-flex size-8 touch-manipulation items-center justify-center rounded-full text-admin-ink transition hover:bg-admin-soft disabled:opacity-40 pointer-coarse:size-10';

/** One compact row (name, quantity, price) so many dishes fit on a tablet without scrolling; add-ons, if any, below. */
export function CashTicketLine({ line, options, onQty, onToggleAddon }: CashTicketLineProps) {
  return (
    <li className="px-3 py-1.5 md:px-4">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold">{line.name}</p>
          <p className="truncate text-[0.7rem] text-admin-muted">{line.categoryName}</p>
        </div>
        <div className="inline-flex shrink-0 items-center rounded-full border border-admin-line">
          <button type="button" onClick={() => onQty(line.qty - 1)} aria-label={ADMIN_CASH_COPY.decrease(line.name)} className={stepButton}>
            {line.qty === 1 ? <Trash2 className="size-4 text-admin-muted" aria-hidden /> : <Minus className="size-4" aria-hidden />}
          </button>
          <output className="min-w-5 text-center text-sm font-bold tabular-nums">{line.qty}</output>
          <button type="button" onClick={() => onQty(line.qty + 1)} disabled={line.qty >= CHECKOUT_LIMITS.maxQty} aria-label={ADMIN_CASH_COPY.increase(line.name)} className={stepButton}>
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
        <p className="min-w-14 shrink-0 text-right font-display text-base font-bold tabular-nums">{formatPrice(lineTotal(line, options))}</p>
      </div>
      {options.length > 0 ? (
        <div role="group" aria-label={ADMIN_CASH_COPY.addonsFor(line.name)} className="mt-1.5 flex flex-wrap gap-1.5">
          {options.map((addon) => {
            const on = line.addonIds.includes(addon.id);
            const Icon = on ? Check : Plus;
            return (
              <button
                key={addon.id}
                type="button"
                aria-pressed={on}
                onClick={() => onToggleAddon(addon.id)}
                className={cn(
                  'inline-flex min-h-8 touch-manipulation items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition pointer-coarse:min-h-9',
                  on ? 'border-neon-deep bg-neon-deep text-admin-bg' : 'border-admin-line bg-admin-soft text-admin-ink hover:border-admin-ink',
                )}
              >
                <Icon className="size-3.5 shrink-0" aria-hidden />
                {addon.label}
                {addon.price_inr > 0 ? <span className="tabular-nums">{formatPrice(addon.price_inr)}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </li>
  );
}
