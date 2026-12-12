import { fail, ok } from '@/lib/api/response';
import { revalidatePublic } from '@/lib/api/menu-handlers';
import { requireAdmin } from '@/lib/auth/require-admin';
import { shopSchema } from '@/lib/checkout/admin-schemas';
import { getShopState, setShopOpen } from '@/lib/db/shop';

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    return ok(await getShopState());
  } catch (error) {
    return fail('Could not load shop status', 500, error);
  }
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = shopSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Invalid input', 400);
  try {
    const state = await setShopOpen(parsed.data.isOpen);
    revalidatePublic();
    return ok(state);
  } catch (error) {
    return fail('Could not update shop status', 500, error);
  }
}
