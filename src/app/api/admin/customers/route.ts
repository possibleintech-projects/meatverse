import { fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { listCustomers } from '@/lib/db/customers';

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    return ok(await listCustomers());
  } catch (error) {
    return fail('Could not load customers', 500, error);
  }
}
