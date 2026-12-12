import { CART_STORAGE_KEY, CHECKOUT_LIMITS } from '@/constants/orders';
import type { CartLine } from '@/types/checkout';

const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let lines: CartLine[] | null = null;

function isCartLine(value: unknown): value is CartLine {
  const line = value as CartLine;
  return Boolean(line && typeof line.key === 'string' && typeof line.itemId === 'string' && Number.isInteger(line.qty) && Array.isArray(line.addons));
}

function read(): CartLine[] {
  if (lines) return lines;
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(CART_STORAGE_KEY) ?? '[]');
    lines = Array.isArray(parsed) ? parsed.filter(isCartLine) : [];
  } catch {
    lines = [];
  }
  return lines;
}

function write(next: CartLine[]): void {
  lines = next;
  try {
    sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: keep the in-memory cart.
  }
  listeners.forEach((listener) => listener());
}

export function lineKey(itemId: string, addonIds: string[]): string {
  return `${itemId}:${[...addonIds].sort().join(',')}`;
}

/** Session cart for Order & pay. Server snapshot is always empty, so hydration never mismatches. */
export const cartStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: read,
  getServerSnapshot: (): CartLine[] => EMPTY,
  add(line: Omit<CartLine, 'key'>): void {
    const key = lineKey(line.itemId, line.addons.map((addon) => addon.id));
    const current = read();
    const existing = current.find((row) => row.key === key);
    if (existing) {
      write(current.map((row) => (row.key === key ? { ...row, qty: Math.min(row.qty + line.qty, CHECKOUT_LIMITS.maxQty) } : row)));
      return;
    }
    if (current.length >= CHECKOUT_LIMITS.maxLines) return;
    write([...current, { ...line, key }]);
  },
  setQty(key: string, qty: number): void {
    const current = read();
    write(qty <= 0 ? current.filter((row) => row.key !== key) : current.map((row) => (row.key === key ? { ...row, qty: Math.min(qty, CHECKOUT_LIMITS.maxQty) } : row)));
  },
  clear(): void {
    write([]);
  },
};

export function cartUnitPrice(line: CartLine): number {
  return line.unitPriceInr + line.addons.reduce((sum, addon) => sum + addon.priceInr, 0);
}
