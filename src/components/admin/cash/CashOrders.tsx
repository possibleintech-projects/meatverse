'use client';

import { useMemo, useRef, useState } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import { PrinterStatus } from '@/components/admin/print/PrinterStatus';
import { CashDishPicker } from '@/components/admin/cash/CashDishPicker';
import { CashTicket } from '@/components/admin/cash/CashTicket';
import { addDish, dishQty, lineTotal, removeDish, type CashDraftLine } from '@/components/admin/cash/cash-line';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import { useAdminMenu } from '@/hooks/useAdminMenu';
import { formatPrice } from '@/lib/menu/format-price';
import type { AdminCategory } from '@/types/admin';
import type { ItemRow } from '@/types/db';

/** Dishes on the left, the order being built on the right. Stacked on phones, with a bar that jumps to the order. */
export function CashOrders() {
  const { data: menu, isError } = useAdminMenu();
  const [lines, setLines] = useState<CashDraftLine[]>([]);
  const ticket = useRef<HTMLDivElement>(null);
  const nextKey = useRef(0);

  const allAddons = useMemo(() => (menu ? [...menu.categories.flatMap((category) => category.addons), ...menu.modifiers] : []), [menu]);
  const total = lines.reduce((sum, line) => sum + lineTotal(line, allAddons), 0);

  const add = (item: ItemRow, category: AdminCategory) => {
    nextKey.current += 1;
    const key = `${item.id}-${nextKey.current}`;
    setLines((current) => addDish(current, item, category, key));
  };

  return (
    <div className="space-y-4">
      <PageHeader title={ADMIN_COPY.cashTitle} description={ADMIN_COPY.pageSubtitles.cash} actions={<PrinterStatus />} />
      {isError ? <p className="text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      {menu ? (
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-6">
          <div className="min-w-0">
            <CashDishPicker menu={menu} lines={lines} onAdd={add} onRemove={(itemId) => setLines((current) => removeDish(current, itemId))} />
            {lines.length > 0 ? (
              <button
                type="button"
                onClick={() => ticket.current?.scrollIntoView()}
                className="sticky bottom-16 z-20 mt-4 flex min-h-12 w-full items-center justify-between rounded-full bg-neon-deep px-5 text-sm font-semibold text-admin-bg shadow-lg md:hidden"
              >
                <span>
                  {ADMIN_COPY.dishCount(dishQty(lines))}, {formatPrice(total)}
                </span>
                <span>{ADMIN_CASH_COPY.reviewOrder}</span>
              </button>
            ) : null}
          </div>
          <div ref={ticket} className="min-w-0 scroll-mt-16 md:sticky md:top-20">
            <CashTicket menu={menu} lines={lines} total={total} onChange={setLines} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
