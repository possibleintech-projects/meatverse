'use client';

import { useEffect, useRef } from 'react';
import { CashTicketLine } from '@/components/admin/cash/CashTicketLine';
import { optionsFor, setLineQty, toggleAddon, type CashDraftLine } from '@/components/admin/cash/cash-line';
import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import type { AdminMenu } from '@/types/admin';

type CashTicketLinesProps = {
  menu: AdminMenu;
  lines: CashDraftLine[];
  /** Token of the order just added, shown until the next dish is picked. */
  lastToken: number | null;
  onChange: (update: (lines: CashDraftLine[]) => CashDraftLine[]) => void;
};

export function CashTicketLines({ menu, lines, lastToken, onChange }: CashTicketLinesProps) {
  const list = useRef<HTMLUListElement>(null);
  const previousCount = useRef(0);

  // A dish added while the list is scrolled would otherwise land out of sight.
  useEffect(() => {
    if (lines.length > previousCount.current && list.current) list.current.scrollTop = list.current.scrollHeight;
    previousCount.current = lines.length;
  }, [lines.length]);

  return (
    <>
      <div role="status">
        {lines.length === 0 && lastToken !== null ? (
          <div className="bg-admin-green-soft px-4 py-5 text-center text-admin-green-ink">
            <p className="text-sm font-semibold">{ADMIN_CASH_COPY.lastToken}</p>
            <p className="font-display text-6xl font-black leading-none tabular-nums">{lastToken}</p>
            <p className="mt-2 text-sm">{ADMIN_CASH_COPY.orderAdded}</p>
          </div>
        ) : null}
      </div>
      {lines.length === 0 ? (
        lastToken === null ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-semibold">{ADMIN_CASH_COPY.emptyTitle}</p>
            <p className="mt-1 text-sm text-admin-muted">{ADMIN_CASH_COPY.emptyHint}</p>
          </div>
        ) : null
      ) : (
        <ul ref={list} className="min-h-0 divide-y divide-admin-line md:flex-1 md:overflow-y-auto">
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
    </>
  );
}
