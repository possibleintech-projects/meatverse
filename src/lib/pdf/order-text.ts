import { ADMIN_COPY } from '@/constants/admin';
import { PAYMENT_METHOD } from '@/constants/orders';
import type { OrderView } from '@/types/checkout';

/** "2× Zinger + Extra cheese", one dish per line, for PDF table cells. */
export function orderItems(order: OrderView): string {
  return order.items
    .map((item) => `${item.qty}× ${item.name}${item.addons.length > 0 ? ` + ${item.addons.map((addon) => addon.label).join(', ')}` : ''}`)
    .join('\n');
}

export function paymentLabel(order: OrderView): string {
  return order.paymentMethod === PAYMENT_METHOD.cash ? ADMIN_COPY.badgeCash : ADMIN_COPY.badgeOnline;
}
