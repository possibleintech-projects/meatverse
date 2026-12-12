import { fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { listLiveOrders, listPaymentIssues, listRevenue } from '@/lib/db/orders';
import { isIsoDay, istDate } from '@/lib/time/ist';

/** ?view=live | payments | revenue (&from=YYYY-MM-DD&to=YYYY-MM-DD, IST days). */
export async function GET(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const params = new URL(request.url).searchParams;
  const view = params.get('view') ?? 'live';
  try {
    if (view === 'live') return ok(await listLiveOrders());
    if (view === 'payments') return ok(await listPaymentIssues());
    if (view === 'revenue') {
      const from = params.get('from');
      const to = params.get('to');
      const today = istDate();
      const orders = await listRevenue(isIsoDay(from) ? from : today, isIsoDay(to) ? to : today);
      return ok({ orders, count: orders.length, totalInr: orders.reduce((sum, order) => sum + order.totalInr, 0) });
    }
    return fail('Unknown view', 400);
  } catch (error) {
    return fail('Could not load orders', 500, error);
  }
}
