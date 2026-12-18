'use client';

import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CashChange, CashChangeResult } from '@/components/admin/cash/CashChange';
import { CashTicketLines } from '@/components/admin/cash/CashTicketLines';
import { dishQty, type CashDraftLine } from '@/components/admin/cash/cash-line';
import { adminButton, adminInput } from '@/components/admin/menu/fields';
import { BusyLabel } from '@/components/admin/BusyLabel';
import type { PrintNote } from '@/components/admin/print/PrintButtons';
import { SegmentedControl } from '@/components/admin/SegmentedControl';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_BUSY } from '@/constants/admin-busy';
import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import { ADMIN_PRINT_COPY } from '@/constants/admin-print';
import { API } from '@/constants/api';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { CHECKOUT_LIMITS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import { digitsOnlyPhone, INDIAN_MOBILE, normalisePhone } from '@/lib/checkout/phone';
import { formatPrice } from '@/lib/menu/format-price';
import { isPrinterReady } from '@/lib/printer/bluetooth';
import { printBill } from '@/lib/printer/print';
import { cn } from '@/lib/utils/cn';
import type { AdminMenu } from '@/types/admin';
import type { OrderView } from '@/types/checkout';

/** Shorter than the usual admin input, so the bottom section leaves more room for dishes. */
const field = cn(adminInput, 'min-h-9 md:min-h-10');

const CASH_OPTIONS = [
  { id: 'yes', label: ADMIN_COPY.cashReceived },
  { id: 'no', label: ADMIN_COPY.cashNotReceived },
] as const;

type CashTicketProps = {
  menu: AdminMenu;
  lines: CashDraftLine[];
  total: number;
  onChange: (update: (lines: CashDraftLine[]) => CashDraftLine[]) => void;
};

/** The order being built. From md it stays on screen: dishes scroll inside, total and button never move. */
export function CashTicket({ menu, lines, total, onChange }: CashTicketProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [cashReceived, setCashReceived] = useState(true);
  const [given, setGiven] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderView | null>(null);
  const [printNote, setPrintNote] = useState<PrintNote | null>(null);
  const count = dishQty(lines);
  // The next order has started: the previous token must not come back if its dishes are cleared.
  if (lines.length > 0 && lastOrder !== null) setLastOrder(null);

  /** Bill prints by itself when the printer is connected; otherwise the panel says so and offers Print bill. */
  const autoPrint = async (order: OrderView) => {
    if (!isPrinterReady()) return setPrintNote({ tone: 'error', text: ADMIN_PRINT_COPY.notConnected });
    setPrintNote({ tone: 'info', text: ADMIN_PRINT_COPY.printing });
    try {
      await printBill(order);
      setPrintNote({ tone: 'ok', text: ADMIN_PRINT_COPY.printed });
    } catch (cause) {
      setPrintNote({ tone: 'error', text: ADMIN_PRINT_COPY.failed(cause instanceof Error ? cause.message : String(cause)) });
    }
  };

  const create = useMutation({
    mutationFn: () =>
      apiFetch<OrderView>(API.admin.cashOrders, {
        method: 'POST',
        ...jsonBody({
          customerName: name.trim(),
          customerPhone: normalisePhone(phone.trim()),
          cashReceived,
          lines: lines.map((line) => ({ itemId: line.itemId, qty: line.qty, addonIds: line.addonIds })),
        }),
      }),
    onSuccess: (order) => {
      setName('');
      setPhone('');
      setCashReceived(true);
      setGiven('');
      onChange(() => []);
      setError(null);
      setLastOrder(order);
      void autoPrint(order);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.orders });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.display });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.customers });
    },
    onError: (cause) => setError(cause instanceof Error ? cause.message : ADMIN_COPY.cashOrderFailed),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (create.isPending) return;
    const cleanPhone = normalisePhone(phone.trim());
    if (lines.length === 0) return setError(ADMIN_COPY.pickDishes);
    if (!name.trim()) return setError(ADMIN_CASH_COPY.nameRequired);
    if (cleanPhone && !INDIAN_MOBILE.test(cleanPhone)) return setError(CHECKOUT_COPY.phoneInvalid);
    setError(null);
    create.mutate();
  };

  return (
    // Fixed height from md (like a POS bill panel): dishes scroll in the middle, the customer section sits at the bottom.
    <form onSubmit={submit} noValidate className="flex flex-col overflow-hidden rounded-2xl border border-admin-line bg-admin-bg shadow-sm md:h-[calc(100dvh-11.5rem)] md:min-h-[28rem]">
      <div className="flex min-h-12 shrink-0 items-center justify-between border-b border-admin-line px-3 md:px-4">
        <h2 className="text-sm font-bold md:text-base">
          {ADMIN_CASH_COPY.orderTitle}
          {count > 0 ? <span className="ml-2 font-medium text-admin-muted">{ADMIN_COPY.dishCount(count)}</span> : null}
        </h2>
        {count > 0 ? (
          <button type="button" onClick={() => onChange(() => [])} disabled={create.isPending} className="min-h-9 px-1 text-xs pointer-coarse:min-h-11 font-semibold text-admin-muted transition hover:text-neon-deep md:text-sm">
            {ADMIN_CASH_COPY.clear}
          </button>
        ) : null}
      </div>
      <CashTicketLines menu={menu} lines={lines} lastOrder={lastOrder} printNote={printNote} onChange={onChange} />
      {/* Kept short on purpose: every line saved here is room for another dish above. Labels live in the placeholders. */}
      <div className="mt-auto shrink-0 space-y-2 border-t border-admin-line bg-admin-bg p-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.04)] md:p-3">
        <div className="grid grid-cols-2 gap-1.5">
          <label className="block">
            <span className="sr-only">{ADMIN_COPY.customerName}</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder={ADMIN_COPY.customerName} maxLength={CHECKOUT_LIMITS.nameMax} autoComplete="off" className={field} />
          </label>
          <label className="block">
            <span className="sr-only">{ADMIN_CASH_COPY.phoneOptional}</span>
            <input value={phone} onChange={(event) => setPhone(digitsOnlyPhone(event.target.value))} placeholder={ADMIN_CASH_COPY.phoneOptional} inputMode="numeric" autoComplete="off" maxLength={CHECKOUT_LIMITS.phoneDigits} className={field} />
          </label>
        </div>
        <SegmentedControl label={ADMIN_CASH_COPY.cashStatus} options={CASH_OPTIONS} value={cashReceived ? 'yes' : 'no'} onChange={(value) => setCashReceived(value === 'yes')} className="flex p-0.5" />
        {cashReceived && total > 0 ? <CashChange total={total} given={given} onGiven={setGiven} /> : null}
        {error ? <p role="alert" className="text-sm font-semibold text-neon-deep">{error}</p> : null}
        <div className="flex items-center gap-3">
          <p className="shrink-0 leading-none">
            <span className="block text-xs text-admin-muted">{ADMIN_COPY.cashTotal}</span>
            <span className="mt-0.5 block font-display text-2xl font-bold tabular-nums">{formatPrice(total)}</span>
            {cashReceived ? <CashChangeResult total={total} given={given} /> : null}
          </p>
          <button type="submit" disabled={create.isPending} className={cn(adminButton, 'min-h-12 flex-1 bg-neon-deep text-admin-bg hover:bg-neon')}>
            <BusyLabel busy={create.isPending} busyText={ADMIN_BUSY.addCashOrder}>
              {ADMIN_COPY.addCashOrder}
            </BusyLabel>
          </button>
        </div>
      </div>
    </form>
  );
}
