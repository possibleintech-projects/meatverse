'use client';

import { useEffect, useRef } from 'react';
import { CashTicketLine } from '@/components/admin/cash/CashTicketLine';
import { PrintButtons, type PrintNote } from '@/components/admin/print/PrintButtons';
import { optionsFor, setLineQty, toggleAddon, type CashDraftLine } from '@/components/admin/cash/cash-line';
import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import type { AdminMenu } from '@/types/admin';
import type { OrderView } from '@/types/checkout';

type CashTicketLinesProps = {
  menu: AdminMenu;
  lines: CashDraftLine[];
  /** The order just added: its token and print buttons stay until the next dish is picked. */
  lastOrder: OrderView | null;
  /** How the automatic bill print went. */
  printNote: PrintNote | null;
  onChange: (update: (lines: CashDraftLine[]) => CashDraftLine[]) => void;
};

export function CashTicketLines({ menu, lines, lastOrder, printNote, onChange }: CashTicketLinesProps) {
  const list = useRef<HTMLDivElement>(null);
  const previousCount = useRef(0);

  // A dish added while the list is scrolled would otherwise land out of sight.
  useEffect(() => {
    if (lines.length > previousCount.current && list.current) list.current.scrollTop = list.current.scrollHeight;
    previousCount.current = lines.length;
  }, [lines.length]);

  // From md this area takes all the height between the header and the customer section, and scrolls by itself,
  // so the customer fields, total and Add button stay at the bottom however many dishes are added.
  return (
    <div ref={list} className="min-h-0 md:flex-1 md:overflow-y-auto md:overscroll-contain">
      {lines.length === 0 && lastOrder !== null ? (
        <div className="bg-admin-green-soft px-4 py-5 text-center text-admin-green-ink">
          <div role="status">
            <p className="text-sm font-semibold">{ADMIN_CASH_COPY.lastToken}</p>
            <p className="font-display text-6xl font-black leading-none tabular-nums">{lastOrder.tokenNumber}</p>
            <p className="mt-2 text-sm">{ADMIN_CASH_COPY.orderAdded}</p>
          </div>
          <div className="mt-3 text-left">
            <PrintButtons key={lastOrder.id} order={lastOrder} note={printNote} />
          </div>
        </div>
      ) : null}
      {lines.length === 0 ? (
        lastOrder === null ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-semibold">{ADMIN_CASH_COPY.emptyTitle}</p>
            <p className="mt-1 text-sm text-admin-muted">{ADMIN_CASH_COPY.emptyHint}</p>
          </div>
        ) : null
      ) : (
        <ul className="divide-y divide-admin-line">
          {lines.map((line) => (
            <CashTicketLine
              key={line.key}
              line={line}
              options={optionsFor(menu, line)}
              onQty={(qty) => onChange((current) => setLineQty(current, line.key, qty))}
              onToggleAddon={(addonId) => onChange((current) => toggleAddon(current, line.key, addonId))}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
