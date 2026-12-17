import { errorMessage, fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { kitchenStatusSchema } from '@/lib/checkout/admin-schemas';
import { assertCanDeliver, collectCashPayment } from '@/lib/db/cash-orders';
import { advanceKitchenStatus, getOrderRow } from '@/lib/db/orders';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '@/constants/orders';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const parsed = kitchenStatusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Invalid status', 400);
  try {
    if (parsed.data.status === ORDER_STATUS.delivered) {
      const row = await getOrderRow(id);
      if (!row) return fail('Order not found', 404);
      assertCanDeliver(row, Boolean(parsed.data.collectCash));
      if (row.payment_method === PAYMENT_METHOD.cash && row.payment_status !== PAYMENT_STATUS.paid) {
        await collectCashPayment(id);
      }
    }
    return ok(await advanceKitchenStatus(id, parsed.data.status));
  } catch (error) {
    return fail(errorMessage(error, 'Could not update the order'), 409, error);
  }
}
