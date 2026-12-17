'use client';

import { adminButton } from '@/components/admin/menu/fields';
import { lineTotal, type CashDraftLine } from '@/components/admin/cash/cash-line';
import { ADMIN_COPY } from '@/constants/admin';
import { CHECKOUT_LIMITS } from '@/constants/orders';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { AdminMenu } from '@/types/admin';
import type { AddonRow } from '@/types/db';

type CashSelectedLinesProps = {
  menu: AdminMenu;
  lines: CashDraftLine[];
  onChange: (lines: CashDraftLine[]) => void;
};

function optionsFor(menu: AdminMenu, line: CashDraftLine): AddonRow[] {
  const category = menu.categories.find((row) => row.id === line.categoryId);
  return [...(category?.addons ?? []).filter((addon) => addon.is_enabled), ...menu.modifiers.filter((addon) => addon.is_enabled)];
}

export function CashSelectedLines({ menu, lines, onChange }: CashSelectedLinesProps) {
  if (lines.length === 0) return <p className="rounded-2xl border border-dashed border-admin-line p-4 text-center text-sm text-admin-muted">{ADMIN_COPY.pickDishes}</p>;

  const update = (key: string, patch: Partial<CashDraftLine>) => onChange(lines.map((line) => (line.key === key ? { ...line, ...patch } : line)));

  return (
    <section className="space-y-2">
      <h2 className="text-xs font-semibold text-admin-muted md:text-sm">{ADMIN_COPY.selectedDishes}</h2>
      <ul className="space-y-2">
        {lines.map((line) => {
          const options = optionsFor(menu, line);
          return (
            <li key={line.key} className="rounded-2xl border border-admin-line bg-admin-bg p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold">{line.name}</p>
                <p className="shrink-0 text-sm font-bold">{formatPrice(lineTotal(line, options))}</p>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <label className="text-xs font-semibold text-admin-muted">
                  {ADMIN_COPY.qty}
                  <input
                    type="number"
                    min={1}
                    max={CHECKOUT_LIMITS.maxQty}
                    value={line.qty}
                    onChange={(event) => update(line.key, { qty: Math.min(CHECKOUT_LIMITS.maxQty, Math.max(1, Number(event.target.value) || 1)) })}
                    className="ml-2 min-h-9 w-16 rounded-xl border border-admin-line px-2 text-sm text-admin-ink"
                  />
                </label>
                <button type="button" onClick={() => onChange(lines.filter((row) => row.key !== line.key))} className={cn(adminButton, 'ml-auto border border-admin-line text-admin-muted')}>
                  {ADMIN_COPY.removeDish}
                </button>
              </div>
              {options.length > 0 ? (
                <fieldset className="mt-2 min-w-0">
                  <legend className="text-xs font-semibold text-admin-muted">{ADMIN_COPY.dishOptions}</legend>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {options.map((addon) => {
                      const on = line.addonIds.includes(addon.id);
                      return (
                        <label key={addon.id} className={cn('inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-1 text-xs', on ? 'border-neon-deep text-neon-deep' : 'border-admin-line text-admin-muted')}>
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => update(line.key, { addonIds: on ? line.addonIds.filter((id) => id !== addon.id) : [...line.addonIds, addon.id] })}
                            className="sr-only"
                          />
                          {addon.label}
                          {addon.price_inr > 0 ? ` +${formatPrice(addon.price_inr)}` : ''}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
