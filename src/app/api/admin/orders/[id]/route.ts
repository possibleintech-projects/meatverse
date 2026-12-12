import { errorMessage, fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { kitchenStatusSchema } from '@/lib/checkout/admin-schemas';
import { advanceKitchenStatus } from '@/lib/db/orders';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const parsed = kitchenStatusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Invalid status', 400);
  try {
    return ok(await advanceKitchenStatus(id, parsed.data.status));
  } catch (error) {
    return fail(errorMessage(error, 'Could not update the order'), 409, error);
  }
}
