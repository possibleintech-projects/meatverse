export const PHONEPE_ENVS = {
  SANDBOX: 'SANDBOX',
  PRODUCTION: 'PRODUCTION',
} as const;

export const PHONEPE_HOSTS = {
  production: {
    oauthHost: 'https://api.phonepe.com/apis/identity-manager',
    apiHost: 'https://api.phonepe.com/apis/pg',
    v1Host: 'https://api.phonepe.com/apis/hermes',
  },
  sandbox: {
    oauthHost: 'https://api-preprod.phonepe.com/apis/pg-sandbox',
    apiHost: 'https://api-preprod.phonepe.com/apis/pg-sandbox',
    v1Host: 'https://api-preprod.phonepe.com/apis/pg-sandbox',
  },
} as const;

export const PAYMENT_ERRORS = {
  ALREADY_STARTED: 'A payment for this order was already started. Please place a new order.',
  CREDENTIALS_MISSING:
    'PhonePe sandbox credentials are not configured. Set PHONEPE_CLIENT_ID and PHONEPE_CLIENT_SECRET.',
  PROD_CREDENTIALS_MISSING:
    'PhonePe production credentials are not configured. Set PHONEPE_MERCHANT_ID and PHONEPE_API_KEY.',
  CALLBACK_UNAUTHORIZED: 'Invalid payment callback credentials',
  INIT_FAILED: 'Payment initiation failed',
  STATUS_FAILED: 'Status check failed',
} as const;

export const PAYMENT_CALLBACK_AUTH = {
  HEADER: 'authorization',
} as const;

export const PHONEPE_V2 = {
  TOKEN_TYPE: 'O-Bearer',
  PAY_FLOW: 'PG_CHECKOUT',
  EXPIRE_AFTER_SECONDS: 1200,
} as const;

export const PHONEPE_STATES = {
  completed: 'COMPLETED',
  failed: 'FAILED',
} as const;
