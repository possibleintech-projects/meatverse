import 'server-only';
import { PAYMENT_ERRORS, PHONEPE_STATES, PHONEPE_V2 } from '@/constants/payment';
import {
  assertPhonePeCredentialsConfigured,
  getPhonePeAccessToken,
  getPhonePeHosts,
  isPhonePeProductionV1,
} from '@/lib/payment/phonepe-auth';
import { createPhonePePaymentV1, getPhonePeStatusV1 } from '@/lib/payment/phonepe-v1';
import type { CreatePaymentInput, CreatePaymentResult, PaymentStatusResult } from '@/lib/payment/types';

export async function createPhonePePayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
  const configured = assertPhonePeCredentialsConfigured();
  if (!configured.ok) return { error: configured.error };
  if (isPhonePeProductionV1()) return createPhonePePaymentV1(input);

  try {
    const token = await getPhonePeAccessToken();
    const response = await fetch(`${getPhonePeHosts().apiHost}/checkout/v2/pay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `${PHONEPE_V2.TOKEN_TYPE} ${token}` },
      body: JSON.stringify({
        merchantOrderId: input.merchantOrderId,
        amount: input.amountInPaise,
        expireAfter: PHONEPE_V2.EXPIRE_AFTER_SECONDS,
        paymentFlow: { type: PHONEPE_V2.PAY_FLOW, merchantUrls: { redirectUrl: input.redirectUrl } },
      }),
    });
    const raw = (await response.json()) as { redirectUrl?: string; orderId?: string; message?: string; code?: string };
    if (!response.ok || !raw.redirectUrl) return { error: raw.message ?? raw.code ?? PAYMENT_ERRORS.INIT_FAILED, raw };
    return { redirectUrl: raw.redirectUrl, phonepeOrderId: raw.orderId, raw };
  } catch (error) {
    return { error: error instanceof Error ? error.message : PAYMENT_ERRORS.INIT_FAILED };
  }
}

export async function getPhonePeStatus(merchantOrderId: string): Promise<PaymentStatusResult> {
  if (isPhonePeProductionV1()) return getPhonePeStatusV1(merchantOrderId);

  try {
    const token = await getPhonePeAccessToken();
    const path = `/checkout/v2/order/${encodeURIComponent(merchantOrderId)}/status`;
    const response = await fetch(`${getPhonePeHosts().apiHost}${path}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `${PHONEPE_V2.TOKEN_TYPE} ${token}` },
    });
    const raw = (await response.json()) as { state?: string; amount?: number; paymentDetails?: Array<{ transactionId?: string; state?: string }> };
    const paid = raw.paymentDetails?.find((detail) => detail.state === PHONEPE_STATES.completed) ?? raw.paymentDetails?.[0];
    return { success: raw.state === PHONEPE_STATES.completed, state: raw.state, amountInPaise: raw.amount, transactionId: paid?.transactionId, raw };
  } catch (error) {
    return { success: false, state: 'ERROR', raw: { message: error instanceof Error ? error.message : PAYMENT_ERRORS.STATUS_FAILED } };
  }
}
