import { z } from 'zod';
import { fail, ok } from '@/lib/api/response';
import { getOrder } from '@/lib/db/orders';

/** Public order lookup by unguessable UUID, for the customer token page. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return fail('Order not found', 404);
  try {
    const order = await getOrder(id);
    if (!order) return fail('Order not found', 404);
    return ok(order);
  } catch (error) {
    return fail('Could not load the order', 500, error);
  }
}
