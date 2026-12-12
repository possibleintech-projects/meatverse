import { MERCHANT_ORDER_PREFIX, PAYMENT_STATUS } from '@/constants/orders';
import { API } from '@/constants/api';
import { PAYMENT_ERRORS } from '@/constants/payment';
import { orderStatusPath } from '@/constants/routes';
import { fail, ok } from '@/lib/api/response';
import { orderIdSchema } from '@/lib/checkout/schemas';
import { syncOrderPayment } from '@/lib/checkout/sync-payment';
import { getOrderRow, setMerchantOrderId } from '@/lib/db/orders';
import { assertPhonePeCredentialsConfigured } from '@/lib/payment/phonepe-auth';
import { createPhonePePayment } from '@/lib/payment/phonepe';
import { resolveSiteUrl } from '@/lib/payment/site-url';

/** Starts a PhonePe checkout for a pending order and returns the redirect URL. */
export async function POST(request: Request) {
  const parsed = orderIdSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Invalid orderId', 400);

  const configured = assertPhonePeCredentialsConfigured();
  if (!configured.ok) return fail(configured.error, 503);

  try {
    const order = await getOrderRow(parsed.data.orderId);
    if (!order) return fail('Order not found', 404);
    if (order.payment_status !== PAYMENT_STATUS.pending) return fail('This order is already settled', 409);
    // One PhonePe checkout per order. A second one would replace the merchant id, so a payment
    // made on the first attempt could no longer be matched. Settle the existing attempt instead.
    if (order.phonepe_merchant_order_id) {
      const outcome = await syncOrderPayment(order);
      return fail(outcome === 'paid' ? 'This order is already paid' : PAYMENT_ERRORS.ALREADY_STARTED, 409);
    }

    const siteUrl = resolveSiteUrl(request);
    const merchantOrderId = `${MERCHANT_ORDER_PREFIX}-${order.id.replace(/-/g, '').slice(0, 12)}-${Date.now().toString().slice(-6)}`;
    await setMerchantOrderId(order.id, merchantOrderId);

    const result = await createPhonePePayment({
      merchantOrderId,
      amountInPaise: order.total_inr * 100,
      redirectUrl: `${siteUrl}${orderStatusPath(order.id)}`,
      callbackUrl: `${siteUrl}${API.phonepeCallback}`,
    });
    if ('error' in result) return fail(result.error || PAYMENT_ERRORS.INIT_FAILED, 502, result.raw);

    return ok({ redirectUrl: result.redirectUrl, merchantOrderId });
  } catch (error) {
    return fail(PAYMENT_ERRORS.INIT_FAILED, 500, error);
  }
}
