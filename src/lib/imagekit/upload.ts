import 'server-only';
import { IMAGE_UPLOAD, UPLOAD_COPY } from '@/constants/upload';

function folderPath(): string {
  const base = (process.env.IMAGEKIT_FOLDER ?? '/').replace(/\/+$/, '');
  return `${base}/${IMAGE_UPLOAD.folder}`.replace(/\/{2,}/g, '/');
}

/** Uploads one image with the private key (never sent to the browser) and returns its public URL. */
export async function uploadToImageKit(file: File, fileName: string): Promise<string> {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) throw new Error(UPLOAD_COPY.notConfigured);

  const form = new FormData();
  form.append('file', file, fileName);
  form.append('fileName', fileName);
  form.append('folder', folderPath());
  form.append('useUniqueFileName', 'true');

  const response = await fetch(IMAGE_UPLOAD.endpoint, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${privateKey}:`).toString('base64')}` },
    body: form,
  });
  const body = (await response.json().catch(() => ({}))) as { url?: string; message?: string };
  if (!response.ok || !body.url) throw new Error(body.message ?? UPLOAD_COPY.failed);
  return body.url;
}
