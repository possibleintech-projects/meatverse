import { IMAGE_UPLOAD, UPLOAD_COPY } from '@/constants/upload';
import { errorMessage, fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { uploadToImageKit } from '@/lib/imagekit/upload';

const safeName = (value: string) => value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'image';
const EXTENSION: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };

/** multipart/form-data: file (image), name (optional, used for the file name). Returns { url }. */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return fail(UPLOAD_COPY.failed, 400);
  if (!(IMAGE_UPLOAD.accept as readonly string[]).includes(file.type)) return fail(UPLOAD_COPY.badType, 415);
  if (file.size > IMAGE_UPLOAD.maxBytes) return fail(UPLOAD_COPY.tooLarge, 413);

  const name = safeName(String(form?.get('name') ?? 'image'));
  try {
    const url = await uploadToImageKit(file, `${name}.${EXTENSION[file.type]}`);
    return ok({ url });
  } catch (error) {
    return fail(errorMessage(error, UPLOAD_COPY.failed), 502, error);
  }
}
