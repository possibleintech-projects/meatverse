import { PAYMENT_METHOD, PAYMENT_STATUS } from '@/constants/orders';
import type { OrderView } from '@/types/checkout';

/** True when a walk-in cash order still needs the money collected at the counter. */
export function needsCashCollection(order: Pick<OrderView, 'paymentMethod' | 'paymentStatus'>): boolean {
  return order.paymentMethod === PAYMENT_METHOD.cash && order.paymentStatus !== PAYMENT_STATUS.paid;
}
