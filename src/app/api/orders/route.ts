import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { errorMessage, fail, ok } from '@/lib/api/response';
import { createOrderSchema } from '@/lib/checkout/schemas';
import { createOrder } from '@/lib/db/orders';
import { getShopState } from '@/lib/db/shop';
import { isSupabaseConfigured } from '@/lib/supabase/admin';

/** Creates a pending order. Prices are recomputed from the database. */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return fail(CHECKOUT_COPY.shopClosedTitle, 503);

  const parsed = createOrderSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'Invalid order', 400);

  try {
    const shop = await getShopState();
    if (!shop.isOpen) return fail(CHECKOUT_COPY.shopClosedTitle, 409);
    const order = await createOrder(parsed.data);
    return ok({ id: order.id, totalInr: order.totalInr }, 201);
  } catch (error) {
    return fail(errorMessage(error, CHECKOUT_COPY.orderFailed), 400, error);
  }
}
