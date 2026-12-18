'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { printerStore, restorePrinter } from '@/lib/printer/bluetooth';

/** Live Bluetooth printer state. Reconnects to the last printer on mount where Chrome allows it. */
export function usePrinter() {
  const state = useSyncExternalStore(printerStore.subscribe, printerStore.snapshot, printerStore.serverSnapshot);
  useEffect(() => {
    void restorePrinter();
  }, []);
  return state;
}
