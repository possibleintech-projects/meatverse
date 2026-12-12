import 'server-only';
import { auth, isAdminRole } from '@/lib/auth/auth';
import { fail } from '@/lib/api/response';

/** Returns an error response when the caller is not an admin, else null. */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return fail('Unauthorized', 401);
  }
  return null;
}
