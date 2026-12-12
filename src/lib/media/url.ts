/**
 * Optional CDN origin for content media (menu boards, dish photos, hero images, About panels, clip videos and posters).
 * Set NEXT_PUBLIC_MEDIA_BASE_URL at build time, for example https://ik.imagekit.io/<id>, to serve them from ImageKit.
 * Empty or unset keeps the local /public path. Next inlines the value into the static export, so rebuild after changing it.
 * The favicon, logo mark and loader assets always stay local.
 */
const MEDIA_BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? '').replace(/\/+$/, '');

/** Origin of the media CDN, or null when media is served locally. Used to open the connection early. */
export const MEDIA_ORIGIN: string | null = (() => {
  try {
    return MEDIA_BASE ? new URL(MEDIA_BASE).origin : null;
  } catch {
    return null;
  }
})();

export const mediaUrl = (path: `/${string}`): string => `${MEDIA_BASE}${path}`;

/** Resolve a stored image value: full URLs pass through, `/paths` go through the media CDN. */
export function resolveMedia(value: string): string {
  if (!value || /^https?:\/\//.test(value)) return value;
  return value.startsWith('/') ? mediaUrl(value as `/${string}`) : value;
}
