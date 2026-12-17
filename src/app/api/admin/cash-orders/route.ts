import { errorMessage, fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { cashOrderSchema } from '@/lib/checkout/schemas';
import { createCashOrder } from '@/lib/db/cash-orders';

/** Creates a walk-in cash order. Prices are recomputed from the database. */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = cashOrderSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'Invalid order', 400);

  try {
    const order = await createCashOrder(parsed.data);
    return ok(order, 201);
  } catch (error) {
    return fail(errorMessage(error, 'Could not create the cash order'), 400, error);
  }
}
