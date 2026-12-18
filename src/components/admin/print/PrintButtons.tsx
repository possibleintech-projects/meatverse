'use client';

import { useState } from 'react';
import { ChefHat, Printer } from 'lucide-react';
import { BusyLabel } from '@/components/admin/BusyLabel';
import { adminButton } from '@/components/admin/menu/fields';
import { ADMIN_PRINT_COPY } from '@/constants/admin-print';
import { usePrinter } from '@/hooks/usePrinter';
import { connectPrinter, isPrinterReady } from '@/lib/printer/bluetooth';
import { printBill, printKot } from '@/lib/printer/print';
import { cn } from '@/lib/utils/cn';
import type { OrderView } from '@/types/checkout';

type Job = 'bill' | 'kot';
export type PrintNote = { tone: 'info' | 'ok' | 'error'; text: string };

type PrintButtonsProps = {
  order: OrderView;
  /** Result of the automatic print, shown until a button is used. */
  note?: PrintNote | null;
  size?: 'sm' | 'md';
};

const toneClass = { info: 'text-admin-muted', ok: 'text-admin-green-ink', error: 'text-neon-deep' } as const;

/** Reprint the bill or print a kitchen ticket. Not connected yet: the tap opens the printer picker first. */
export function PrintButtons({ order, note = null, size = 'md' }: PrintButtonsProps) {
  const printer = usePrinter();
  const [busy, setBusy] = useState<Job | null>(null);
  const [result, setResult] = useState<PrintNote | null>(null);
  const shown = result ?? note;

  const print = async (job: Job) => {
    if (busy) return;
    setBusy(job);
    setResult(null);
    try {
      // requestDevice must start inside the tap, so connect before anything else is awaited.
      if (!isPrinterReady()) await connectPrinter();
      await (job === 'bill' ? printBill(order) : printKot(order));
      setResult({ tone: 'ok', text: job === 'bill' ? ADMIN_PRINT_COPY.printed : ADMIN_PRINT_COPY.kotPrinted });
    } catch (cause) {
      setResult({ tone: 'error', text: ADMIN_PRINT_COPY.failed(cause instanceof Error ? cause.message : String(cause)) });
    } finally {
      setBusy(null);
    }
  };

  if (printer.status === 'unsupported') return null;
  const small = size === 'sm';

  const button = cn(
    adminButton,
    'flex-1 touch-manipulation gap-1.5 whitespace-nowrap border border-admin-line bg-admin-bg px-2 text-admin-ink hover:border-admin-ink pointer-coarse:min-h-11',
    small && 'min-h-8 text-[0.7rem] md:min-h-9 lg:text-xs',
  );

  return (
    <div className="space-y-1">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => void print('bill')} disabled={busy !== null} aria-label={ADMIN_PRINT_COPY.printBill} className={button}>
          <BusyLabel busy={busy === 'bill'} busyText={ADMIN_PRINT_COPY.printing}>
            <Printer className="size-4 shrink-0" aria-hidden />
            {small ? ADMIN_PRINT_COPY.billShort : ADMIN_PRINT_COPY.printBill}
          </BusyLabel>
        </button>
        <button type="button" onClick={() => void print('kot')} disabled={busy !== null} aria-label={ADMIN_PRINT_COPY.printKot} className={button}>
          <BusyLabel busy={busy === 'kot'} busyText={ADMIN_PRINT_COPY.printing}>
            <ChefHat className="size-4 shrink-0" aria-hidden />
            {small ? ADMIN_PRINT_COPY.kotShort : ADMIN_PRINT_COPY.printKot}
          </BusyLabel>
        </button>
      </div>
      <p role="status" className={cn('text-xs font-semibold', shown ? toneClass[shown.tone] : 'sr-only')}>
        {shown?.text}
      </p>
    </div>
  );
}
