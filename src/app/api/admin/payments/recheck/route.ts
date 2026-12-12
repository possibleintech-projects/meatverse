import { z } from 'zod';
import { fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { recheckPendingPayments, syncOrderPayment, type RecheckSummary } from '@/lib/checkout/sync-payment';
import { getOrderRow } from '@/lib/db/orders';
import { assertPhonePeCredentialsConfigured } from '@/lib/payment/phonepe-auth';

const bodySchema = z.object({ orderId: z.uuid().optional(), auto: z.boolean().optional() });

/** Automatic runs from every open admin tab share one pass per minute. */
const AUTO_MIN_GAP_MS = 60_000;
let lastAutoRun = 0;

/**
 * Re-asks PhonePe about unpaid orders, so a missed webhook never leaves a paid customer without a token.
 * { orderId } rechecks one order (Payments page button); otherwise every unpaid order 2 min – 48 h old.
 */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const configured = assertPhonePeCredentialsConfigured();
  if (!configured.ok) return fail(configured.error, 503);

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Invalid request', 400);
  const { orderId, auto } = parsed.data;

  try {
    if (orderId) {
      const order = await getOrderRow(orderId);
      if (!order) return fail('Order not found', 404);
      return ok({ outcome: await syncOrderPayment(order) });
    }
    if (auto && Date.now() - lastAutoRun < AUTO_MIN_GAP_MS) return ok<RecheckSummary | null>(null);
    if (auto) lastAutoRun = Date.now();
    return ok(await recheckPendingPayments());
  } catch (error) {
    return fail('Could not check payments with PhonePe', 500, error);
  }
}
