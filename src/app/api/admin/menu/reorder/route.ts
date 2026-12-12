import { ADMIN_COPY } from '@/constants/admin';
import { revalidatePublic } from '@/lib/api/menu-handlers';
import { errorMessage, fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { reorderSchema } from '@/lib/checkout/admin-schemas';
import { MENU_TABLES, reorderMenuRows } from '@/lib/db/admin-menu';

/** Body: { resource: 'categories' | 'items' | 'addons', ids: [...] } in the new display order. */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = reorderSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Invalid order', 400);
  try {
    await reorderMenuRows(MENU_TABLES[parsed.data.resource], parsed.data.ids);
    revalidatePublic();
    return ok({ ids: parsed.data.ids });
  } catch (error) {
    return fail(errorMessage(error, ADMIN_COPY.saveError), 400, error);
  }
}
