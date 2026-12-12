import { fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getAdminMenu } from '@/lib/db/admin-menu';

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    return ok(await getAdminMenu());
  } catch (error) {
    return fail('Could not load the menu', 500, error);
  }
}
