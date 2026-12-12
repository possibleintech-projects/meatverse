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

/** The webhook body is only trusted to say which order changed; sync-payment confirms the state. */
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
