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
  raw: unknown;
};
