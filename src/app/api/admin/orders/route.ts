import { fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { listLiveOrders, listOrdersCreated, listPaymentIssues, listRevenue } from '@/lib/db/orders';
import { isIsoDay, istDate } from '@/lib/time/ist';

/** ?view=live | payments | revenue | overview (&from=YYYY-MM-DD&to=YYYY-MM-DD, IST days). */
export async function GET(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const params = new URL(request.url).searchParams;
  const view = params.get('view') ?? 'live';
  try {
    if (view === 'live') return ok(await listLiveOrders());
    if (view === 'payments') return ok(await listPaymentIssues());
    const today = istDate();
    const from = params.get('from');
    const to = params.get('to');
    const range = [isIsoDay(from) ? from : today, isIsoDay(to) ? to : today] as const;
    if (view === 'revenue') {
      const orders = await listRevenue(...range);
      return ok({ orders, count: orders.length, totalInr: orders.reduce((sum, order) => sum + order.totalInr, 0) });
    }
    if (view === 'overview') return ok(await listOrdersCreated(...range));
    return fail('Unknown view', 400);
  } catch (error) {
    return fail('Could not load orders', 500, error);
  }
}
