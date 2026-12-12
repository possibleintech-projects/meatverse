/**
 * Prefer the host the browser used (ngrok, localhost, production) for the PhonePe
 * redirect so the customer lands back on the same origin.
 */
export function resolveSiteUrl(request: Request): string {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost ?? request.headers.get('host');
  const forwardedProto = request.headers.get('x-forwarded-proto');

  if (host) {
    const proto = forwardedProto ?? (forwardedHost || host.includes('ngrok') ? 'https' : 'http');
    return `${proto}://${host}`.replace(/\/$/, '');
  }
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
}
