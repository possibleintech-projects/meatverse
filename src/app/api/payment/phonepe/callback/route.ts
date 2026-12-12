import { PAYMENT_ERRORS } from '@/constants/payment';
import { fail, ok } from '@/lib/api/response';
import { syncOrderPayment } from '@/lib/checkout/sync-payment';
import { findOrderByMerchantId } from '@/lib/db/orders';
import { verifyPhonePeCallbackAuth } from '@/lib/payment/callback-auth';
import { extractMerchantOrderId, type WebhookBody } from '@/lib/payment/webhook';

/**
 * PhonePe server-to-server webhook. The body is only used to find the order: its state is
 * confirmed with PhonePe's status API (amount included) before anything changes.
 */
export async function POST(request: Request) {
  const authResult = verifyPhonePeCallbackAuth(request);
  if (!authResult.ok) return fail(authResult.error, 401);

  try {
    const body = (await request.json().catch(() => ({}))) as WebhookBody;
    const merchantOrderId = extractMerchantOrderId(body);
    if (!merchantOrderId) return fail('Invalid callback', 400);

    const order = await findOrderByMerchantId(merchantOrderId);
    if (!order) return fail('Order not found', 404);

    const outcome = await syncOrderPayment(order);
    return ok({ received: true, outcome });
  } catch (error) {
    return fail(PAYMENT_ERRORS.CALLBACK_UNAUTHORIZED, 500, error);
  }
}
