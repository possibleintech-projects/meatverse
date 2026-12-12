import 'server-only';
import { PAYMENT_ERRORS, PHONEPE_ENVS, PHONEPE_HOSTS } from '@/constants/payment';

type PhonePeEnv = (typeof PHONEPE_ENVS)[keyof typeof PHONEPE_ENVS];

let tokenCache: { accessToken: string; expiresAtMs: number } | null = null;

export function getPhonePeEnv(): PhonePeEnv {
  const env = (process.env.PHONEPE_ENV ?? PHONEPE_ENVS.SANDBOX).toUpperCase();
  return env === PHONEPE_ENVS.PRODUCTION ? PHONEPE_ENVS.PRODUCTION : PHONEPE_ENVS.SANDBOX;
}

/** Production dashboard issues an API key (PG V1). Sandbox issues client id/secret (PG V2). */
export function isPhonePeProductionV1(): boolean {
  return getPhonePeEnv() === PHONEPE_ENVS.PRODUCTION;
}

export function getPhonePeHosts() {
  return isPhonePeProductionV1() ? PHONEPE_HOSTS.production : PHONEPE_HOSTS.sandbox;
}

export function getPhonePeV2Credentials() {
  return {
    clientId: process.env.PHONEPE_CLIENT_ID ?? '',
    clientSecret: process.env.PHONEPE_CLIENT_SECRET ?? '',
    clientVersion: process.env.PHONEPE_CLIENT_VERSION ?? '1',
  };
}

export function getPhonePeV1Credentials() {
  return {
    merchantId: process.env.PHONEPE_MERCHANT_ID ?? '',
    apiKey: process.env.PHONEPE_API_KEY ?? '',
    keyIndex: process.env.PHONEPE_KEY_INDEX ?? '1',
  };
}

export function assertPhonePeCredentialsConfigured(): { ok: true } | { ok: false; error: string } {
  if (isPhonePeProductionV1()) {
    const { merchantId, apiKey } = getPhonePeV1Credentials();
    return merchantId && apiKey ? { ok: true } : { ok: false, error: PAYMENT_ERRORS.PROD_CREDENTIALS_MISSING };
  }
  const { clientId, clientSecret } = getPhonePeV2Credentials();
  return clientId && clientSecret ? { ok: true } : { ok: false, error: PAYMENT_ERRORS.CREDENTIALS_MISSING };
}

/** OAuth access token for PhonePe PG V2, cached until a minute before expiry. */
export async function getPhonePeAccessToken(): Promise<string> {
  const { clientId, clientSecret, clientVersion } = getPhonePeV2Credentials();
  if (!clientId || !clientSecret) throw new Error(PAYMENT_ERRORS.CREDENTIALS_MISSING);

  const now = Date.now();
  if (tokenCache && tokenCache.expiresAtMs > now + 60_000) return tokenCache.accessToken;

  const response = await fetch(`${getPhonePeHosts().oauthHost}/v1/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_version: clientVersion,
      client_secret: clientSecret,
      grant_type: 'client_credentials',
    }),
  });
  const raw = (await response.json()) as { access_token?: string; expires_at?: number; message?: string; code?: string };
  if (!response.ok || !raw.access_token) {
    throw new Error(raw.message ?? raw.code ?? 'Failed to get PhonePe access token');
  }

  const expiresAtMs = typeof raw.expires_at === 'number' ? raw.expires_at * 1000 : now + 50 * 60_000;
  tokenCache = { accessToken: raw.access_token, expiresAtMs };
  return raw.access_token;
}
