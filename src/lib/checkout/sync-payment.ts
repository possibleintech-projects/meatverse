import 'server-only';
import { PAYMENT_STATUS } from '@/constants/orders';
import { PHONEPE_STATES } from '@/constants/payment';
import { markOrderFailed, markOrderPaid } from '@/lib/db/orders';
import { getPhonePeStatus } from '@/lib/payment/phonepe';
import type { OrderRow } from '@/types/db';

/** Asks PhonePe for the latest state of a pending order and records it. */
export async function syncOrderPayment(order: OrderRow): Promise<void> {
  if (order.payment_status !== PAYMENT_STATUS.pending || !order.phonepe_merchant_order_id) return;
  const status = await getPhonePeStatus(order.phonepe_merchant_order_id);
  if (status.success) {
    await markOrderPaid(order.id);
  } else if (status.state === PHONEPE_STATES.failed) {
    await markOrderFailed(order.id);
  }
}
