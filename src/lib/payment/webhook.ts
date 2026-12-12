export type WebhookBody = {
  event?: string;
  payload?: {
    merchantOrderId?: string;
    originalMerchantOrderId?: string;
    orderId?: string;
    state?: string;
    paymentDetails?: Array<{ transactionId?: string }>;
  };
  data?: { merchantTransactionId?: string; merchantOrderId?: string; state?: string; transactionId?: string };
  merchantOrderId?: string;
  merchantTransactionId?: string;
  code?: string;
  success?: boolean;
};

const SUCCESS_EVENTS = ['checkout.order.completed', 'pg.order.completed'];
const FAILED_EVENTS = ['checkout.order.failed', 'pg.order.failed'];
const SUCCESS_STATES = ['COMPLETED', 'PAYMENT_SUCCESS', 'SUCCESS'];

export function extractMerchantOrderId(body: WebhookBody): string | undefined {
  return (
    body.payload?.originalMerchantOrderId ??
    body.payload?.merchantOrderId ??
    body.data?.merchantOrderId ??
    body.data?.merchantTransactionId ??
    body.merchantOrderId ??
    body.merchantTransactionId
  );
}

export function extractTransactionId(body: WebhookBody): string | undefined {
  return body.payload?.paymentDetails?.[0]?.transactionId ?? body.payload?.orderId ?? body.data?.transactionId;
}

export function isSuccessEvent(body: WebhookBody): boolean {
  const state = body.payload?.state ?? body.data?.state ?? body.code;
  return SUCCESS_EVENTS.includes(body.event ?? '') || SUCCESS_STATES.includes(state ?? '') || body.success === true;
}

export function isFailedEvent(body: WebhookBody): boolean {
  const state = body.payload?.state ?? body.data?.state;
  return FAILED_EVENTS.includes(body.event ?? '') || state === 'FAILED';
}
