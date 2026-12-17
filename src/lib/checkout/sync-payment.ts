import 'server-only';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '@/constants/orders';
import { PHONEPE_STATES } from '@/constants/payment';
import { markOrderFailed, markOrderPaid } from '@/lib/db/orders';
import { getPhonePeStatus } from '@/lib/payment/phonepe';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { RecheckOutcome } from '@/types/admin';
import type { OrderRow } from '@/types/db';

/** Pending orders older than this are rechecked automatically; newer ones are still with the customer. */
const RECHECK_AFTER_MS = 2 * 60_000;
/** PhonePe settles or expires a checkout well within this; older orders are left alone. */
const RECHECK_WINDOW_MS = 48 * 60 * 60_000;
const RECHECK_BATCH = 25;

/**
 * The single place a PhonePe payment is believed: asks PhonePe server-to-server for the order's state
 * (never trusts a webhook body or redirect), and only issues a token when the paid amount equals the order total.
 */
export async function syncOrderPayment(order: OrderRow): Promise<RecheckOutcome> {
  if (order.payment_method === PAYMENT_METHOD.cash) return 'skipped';
  if (order.payment_status !== PAYMENT_STATUS.pending || !order.phonepe_merchant_order_id) return 'skipped';
  const status = await getPhonePeStatus(order.phonepe_merchant_order_id);

  if (status.success) {
    if (status.amountInPaise !== order.total_inr * 100) {
      console.error('[payment] amount mismatch, token withheld', { orderId: order.id, expected: order.total_inr * 100, paid: status.amountInPaise });
      return 'amount_mismatch';
    }
    await markOrderPaid(order.id, status.transactionId);
    return 'paid';
  }
  if (status.state === PHONEPE_STATES.failed) {
    await markOrderFailed(order.id);
    return 'failed';
  }
  return status.state === 'ERROR' ? 'error' : 'pending';
}

export type RecheckSummary = Record<RecheckOutcome, number> & { checked: number };

/** Rechecks every unpaid PhonePe order between 2 minutes and 48 hours old. */
export async function recheckPendingPayments(): Promise<RecheckSummary> {
  const now = Date.now();
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select('*')
    .eq('status', ORDER_STATUS.pendingPayment)
    .not('phonepe_merchant_order_id', 'is', null)
    .lt('created_at', new Date(now - RECHECK_AFTER_MS).toISOString())
    .gt('created_at', new Date(now - RECHECK_WINDOW_MS).toISOString())
    .order('created_at', { ascending: true })
    .limit(RECHECK_BATCH);
  if (error) throw error;

  const summary: RecheckSummary = { checked: 0, paid: 0, failed: 0, pending: 0, amount_mismatch: 0, skipped: 0, error: 0 };
  for (const order of data as OrderRow[]) {
    summary.checked += 1;
    summary[await syncOrderPayment(order).catch((): RecheckOutcome => 'error')] += 1;
  }
  return summary;
}
