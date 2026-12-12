import { PAYMENT_ERRORS } from '@/constants/payment';
import { fail, ok } from '@/lib/api/response';
import { orderIdSchema } from '@/lib/checkout/schemas';
import { syncOrderPayment } from '@/lib/checkout/sync-payment';
import { getOrderRow } from '@/lib/db/orders';
import { assertPhonePeCredentialsConfigured } from '@/lib/payment/phonepe-auth';

/**
 * Called by the token page after PhonePe redirects back. Confirms the payment
 * server-to-server, so a missed webhook (or localhost) still issues a token.
 */
export async function POST(request: Request) {
  const parsed = orderIdSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Invalid orderId', 400);

  const configured = assertPhonePeCredentialsConfigured();
  if (!configured.ok) return fail(configured.error, 503);

  try {
    const order = await getOrderRow(parsed.data.orderId);
    if (!order) return fail('Order not found', 404);
    await syncOrderPayment(order);
    const refreshed = await getOrderRow(order.id);
    return ok({ paymentStatus: refreshed?.payment_status ?? order.payment_status });
  } catch (error) {
    return fail(PAYMENT_ERRORS.STATUS_FAILED, 500, error);
  }
}
