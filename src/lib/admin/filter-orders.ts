import { PAYMENT_METHOD } from '@/constants/orders';
import type { OrderView } from '@/types/checkout';

/** Client-side search across token, name, phone and dish names. */
export function matchesOrder(order: OrderView, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    order.tokenNumber?.toString() ?? '',
    order.customerName,
    order.customerPhone ?? '',
    order.paymentMethod,
    order.paymentMethod === PAYMENT_METHOD.cash ? 'cash' : 'online',
    ...order.items.map((item) => item.name),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}
