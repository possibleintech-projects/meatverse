/** Admin image uploads go to ImageKit; only the returned URL is stored in Supabase. */
export const IMAGE_UPLOAD = {
  /** Server limit, below Vercel's 4.5 MB request cap. Images are compressed in the browser first. */
  maxBytes: 4 * 1024 * 1024,
  accept: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  /** Longest side after browser compression. */
  maxDimension: 1600,
  webpQuality: 0.82,
  folder: 'menu-uploads',
  endpoint: 'https://upload.imagekit.io/api/v1/files/upload',
} as const;

export const UPLOAD_COPY = {
  upload: 'Upload',
  replace: 'Replace',
  remove: 'Remove',
  uploading: 'Uploading…',
  empty: 'No image yet',
  tooLarge: 'Image is too large. Use one under 4 MB.',
  badType: 'Use a JPG, PNG, WebP or AVIF image.',
  failed: 'Upload failed. Try again.',
  notConfigured: 'ImageKit is not configured. Set IMAGEKIT_PRIVATE_KEY.',
} as const;
