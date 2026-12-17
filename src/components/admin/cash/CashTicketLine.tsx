'use client';

import { useState } from 'react';
import { ChevronDown, Minus, Plus, Trash2 } from 'lucide-react';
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

const stepButton = 'inline-flex size-9 touch-manipulation items-center justify-center rounded-full text-admin-ink transition hover:bg-admin-soft disabled:opacity-40 pointer-coarse:size-11';

/** Name and price on top, options and quantity below, so long names fit a narrow tablet panel. */
export function CashTicketLine({ line, options, onQty, onToggleAddon }: CashTicketLineProps) {
  const [open, setOpen] = useState(false);
  const chosen = options.filter((addon) => line.addonIds.includes(addon.id));
  return (
    <li className="px-3 py-2.5 md:px-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug">{line.name}</p>
          <p className="text-xs text-admin-muted">{line.categoryName}</p>
        </div>
        <p className="shrink-0 font-display text-lg font-bold leading-snug tabular-nums">{formatPrice(lineTotal(line, options))}</p>
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        {options.length > 0 ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className={cn('flex min-h-9 min-w-0 items-center gap-1 text-left text-xs font-semibold pointer-coarse:min-h-11', chosen.length > 0 ? 'text-neon-deep' : 'text-admin-muted hover:text-admin-ink')}
          >
            <span className="truncate">{chosen.length > 0 ? `+ ${chosen.map((addon) => addon.label).join(', ')}` : ADMIN_CASH_COPY.addOptions}</span>
            <ChevronDown className={cn('size-3.5 shrink-0 transition', open && 'rotate-180')} aria-hidden />
          </button>
        ) : null}
        <div className="ml-auto inline-flex shrink-0 items-center rounded-full border border-admin-line">
          <button type="button" onClick={() => onQty(line.qty - 1)} aria-label={ADMIN_CASH_COPY.decrease(line.name)} className={stepButton}>
            {line.qty === 1 ? <Trash2 className="size-4 text-admin-muted" aria-hidden /> : <Minus className="size-4" aria-hidden />}
          </button>
          <output className="min-w-6 text-center text-sm font-bold tabular-nums">{line.qty}</output>
          <button type="button" onClick={() => onQty(line.qty + 1)} disabled={line.qty >= CHECKOUT_LIMITS.maxQty} aria-label={ADMIN_CASH_COPY.increase(line.name)} className={stepButton}>
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
      </div>
      {open ? (
        <div className="flex flex-wrap gap-1.5 pb-1 pt-2">
          {options.map((addon) => {
            const on = line.addonIds.includes(addon.id);
            return (
              <button
                key={addon.id}
                type="button"
                aria-pressed={on}
                onClick={() => onToggleAddon(addon.id)}
                className={cn('min-h-9 touch-manipulation rounded-full border px-3 text-xs font-semibold transition pointer-coarse:min-h-11', on ? 'border-neon-deep bg-admin-red-soft text-neon-deep' : 'border-admin-line text-admin-muted hover:border-admin-ink hover:text-admin-ink')}
              >
                {addon.label}
                {addon.price_inr > 0 ? ` +${formatPrice(addon.price_inr)}` : ''}
              </button>
            );
          })}
        </div>
      ) : null}
    </li>
  );
}
