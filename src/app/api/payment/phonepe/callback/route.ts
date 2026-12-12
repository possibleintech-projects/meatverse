import { PAYMENT_ERRORS } from '@/constants/payment';
import { fail, ok } from '@/lib/api/response';
import { findOrderByMerchantId, markOrderFailed, markOrderPaid } from '@/lib/db/orders';
import { verifyPhonePeCallbackAuth } from '@/lib/payment/callback-auth';
import { extractMerchantOrderId, extractTransactionId, isFailedEvent, isSuccessEvent, type WebhookBody } from '@/lib/payment/webhook';

/** PhonePe server-to-server webhook. */
export async function POST(request: Request) {
  const authResult = verifyPhonePeCallbackAuth(request);
  if (!authResult.ok) return fail(authResult.error, 401);

  try {
    const body = (await request.json().catch(() => ({}))) as WebhookBody;
    const merchantOrderId = extractMerchantOrderId(body);
    if (!merchantOrderId) return fail('Invalid callback', 400);

    const order = await findOrderByMerchantId(merchantOrderId);
    if (!order) return fail('Order not found', 404);

    if (isSuccessEvent(body)) {
      await markOrderPaid(order.id, extractTransactionId(body));
    } else if (isFailedEvent(body)) {
      await markOrderFailed(order.id);
    }
    return ok({ received: true });
  } catch (error) {
    return fail(PAYMENT_ERRORS.CALLBACK_UNAUTHORIZED, 500, error);
  }
}
