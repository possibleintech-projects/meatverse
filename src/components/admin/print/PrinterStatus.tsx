'use client';

import { useState } from 'react';
import { Bluetooth, BluetoothConnected, Printer } from 'lucide-react';
import { BusyLabel } from '@/components/admin/BusyLabel';
import { adminPill } from '@/components/admin/menu/fields';
import { ADMIN_PRINT_COPY } from '@/constants/admin-print';
import { usePrinter } from '@/hooks/usePrinter';
import { connectPrinter } from '@/lib/printer/bluetooth';
import { printTest } from '@/lib/printer/print';
import { cn } from '@/lib/utils/cn';

const pill = cn(adminPill, 'inline-flex touch-manipulation items-center gap-2 border pointer-coarse:min-h-11');

/** Page-header control: connect the Bluetooth bill printer once, then see it is ready and run a test print. */
export function PrinterStatus() {
  const printer = usePrinter();
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const test = async () => {
    setTesting(true);
    await run(printTest);
    setTesting(false);
  };

  if (printer.status === 'unsupported') {
    return <p className="max-w-56 text-xs text-admin-muted">{ADMIN_PRINT_COPY.unsupported}</p>;
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {printer.status === 'connected' ? (
        <>
          <span role="status" className={cn(pill, 'border-admin-green/50 bg-admin-green-soft text-admin-green-ink')}>
            <BluetoothConnected className="size-4 shrink-0" aria-hidden />
            {ADMIN_PRINT_COPY.connected(printer.name ?? '')}
          </span>
          <button type="button" onClick={() => void test()} disabled={testing} className={cn(pill, 'border-admin-line text-admin-ink hover:border-admin-ink')}>
            <BusyLabel busy={testing} busyText={ADMIN_PRINT_COPY.printing}>
              <Printer className="size-4 shrink-0" aria-hidden />
              {ADMIN_PRINT_COPY.testPrint}
            </BusyLabel>
          </button>
        </>
      ) : printer.status === 'reconnecting' ? (
        // Still tappable: a tap reconnects at once instead of waiting for the next automatic try.
        <button type="button" onClick={() => void run(connectPrinter)} role="status" className={cn(pill, 'border-admin-line bg-admin-soft text-admin-muted')}>
          <BusyLabel busy busyText={ADMIN_PRINT_COPY.reconnecting(printer.name ?? '')}>
            {ADMIN_PRINT_COPY.reconnecting(printer.name ?? '')}
          </BusyLabel>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void run(connectPrinter)}
          disabled={printer.status === 'connecting'}
          className={cn(pill, 'border-admin-ink text-admin-ink hover:bg-admin-ink hover:text-admin-bg')}
        >
          <BusyLabel busy={printer.status === 'connecting'} busyText={ADMIN_PRINT_COPY.connecting}>
            <Bluetooth className="size-4 shrink-0" aria-hidden />
            {printer.name ? ADMIN_PRINT_COPY.reconnect(printer.name) : ADMIN_PRINT_COPY.connect}
          </BusyLabel>
        </button>
      )}
      {error ? (
        <p role="alert" className="basis-full text-right text-xs font-semibold text-neon-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}
