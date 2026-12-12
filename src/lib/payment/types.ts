export type CreatePaymentInput = {
  merchantOrderId: string;
  amountInPaise: number;
  redirectUrl: string;
  callbackUrl?: string;
};

export type CreatePaymentResult =
  | { redirectUrl: string; phonepeOrderId?: string; raw: unknown }
  | { error: string; raw?: unknown };

export type PaymentStatusResult = {
  success: boolean;
  state?: string;
  /** Amount PhonePe says was paid, in paise. Compared with the order total before a token is issued. */
  amountInPaise?: number;
  transactionId?: string;
  raw: unknown;
};
