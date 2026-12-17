import 'server-only';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '@/constants/orders';
import { getOrder, getOrderRow, markOrderPaid } from '@/lib/db/orders';
import { priceLines } from '@/lib/db/order-pricing';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { CreateOrderInput, OrderView } from '@/types/checkout';
import type { OrderRow } from '@/types/db';

export type CashOrderInput = CreateOrderInput & { cashReceived: boolean };

/** Walk-in cash order. Prices always come from the database. */
export async function createCashOrder(input: CashOrderInput): Promise<OrderView> {
  const db = supabaseAdmin();
  const { lines, totalInr } = await priceLines(input.lines);

  const { data: order, error } = await db
    .from('orders')
    .insert({
      customer_name: input.customerName,
      customer_phone: input.customerPhone || null,
      notes: input.notes || null,
      total_inr: totalInr,
      payment_method: PAYMENT_METHOD.cash,
    })
    .select()
    .single();
  if (error) throw error;

  const orderId = (order as OrderRow).id;
  const { error: itemsError } = await db
    .from('order_items')
    .insert(lines.map((line) => ({ ...line, order_id: orderId })));
  if (itemsError) {
    await db.from('orders').delete().eq('id', orderId);
    throw itemsError;
  }

  try {
    if (input.cashReceived) {
      await markOrderPaid(orderId);
    } else {
      const { error: tokenError } = await db.rpc('assign_cash_order_token', { p_order_id: orderId });
      if (tokenError) throw tokenError;
    }
  } catch (cause) {
    await db.from('orders').delete().eq('id', orderId);
    throw cause;
  }

  return getOrder(orderId) as Promise<OrderView>;
}

/** Records that staff collected cash. Kitchen status and token stay unchanged. */
export async function collectCashPayment(orderId: string): Promise<void> {
  const row = await getOrderRow(orderId);
  if (!row) throw new Error('Order not found');
  if (row.payment_method !== PAYMENT_METHOD.cash) throw new Error('This order is not a cash order');
  if (row.payment_status === PAYMENT_STATUS.paid) return;
  const { error } = await supabaseAdmin().rpc('collect_cash_payment', { p_order_id: orderId });
  if (error) throw error;
}

export function needsCashCollection(order: Pick<OrderRow, 'payment_method' | 'payment_status'>): boolean {
  return order.payment_method === PAYMENT_METHOD.cash && order.payment_status !== PAYMENT_STATUS.paid;
}

export function assertCanDeliver(order: OrderRow, collectCash: boolean): void {
  if (order.status !== ORDER_STATUS.ready) {
    throw new Error(`Cannot move an order from ${order.status} to ${ORDER_STATUS.delivered}`);
  }
  if (needsCashCollection(order) && !collectCash) {
    throw new Error('Collect cash from the customer before delivery.');
  }
}
