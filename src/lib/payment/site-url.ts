const trim = (url: string) => url.replace(/\/+$/, '');

/**
 * Base URL for PhonePe's redirect and webhook. In production it is always NEXT_PUBLIC_SITE_URL:
 * Host / X-Forwarded-Host headers come from the request and must not decide where PhonePe calls back.
 * In development the request host is used so localhost and ngrok work.
 */
export function resolveSiteUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.NODE_ENV === 'production') {
    if (configured) return trim(configured);
    console.error('[payment] NEXT_PUBLIC_SITE_URL is not set; falling back to the request host');
  }
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost ?? request.headers.get('host');
  const forwardedProto = request.headers.get('x-forwarded-proto');

  if (host) {
    const proto = forwardedProto ?? (forwardedHost || host.includes('ngrok') ? 'https' : 'http');
    return trim(`${proto}://${host}`);
  }
  return trim(configured ?? 'http://localhost:3000');
}
