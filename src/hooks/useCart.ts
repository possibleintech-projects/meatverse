'use client';

import { useSyncExternalStore } from 'react';
import { cartStore, cartUnitPrice } from '@/lib/checkout/cart-store';

export function useCart() {
  const lines = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const totalInr = lines.reduce((sum, line) => sum + cartUnitPrice(line) * line.qty, 0);
  return { lines, count, totalInr, add: cartStore.add, setQty: cartStore.setQty, clear: cartStore.clear };
}
