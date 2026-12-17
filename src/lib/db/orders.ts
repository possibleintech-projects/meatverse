import 'server-only';
import { NEXT_KITCHEN_STATUS, ORDER_STATUS, PAYMENT_STATUS } from '@/constants/orders';
import { ORDER_SELECT, toOrderView } from '@/lib/db/order-map';
import { priceLines } from '@/lib/db/order-pricing';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { CreateOrderInput, OrderStatus, OrderView } from '@/types/checkout';
import type { OrderRow, OrderWithItemsRow } from '@/types/db';

export { getDisplayBoard, listLiveOrders, listOrdersCreated, listPaymentIssues, listRevenue } from '@/lib/db/order-lists';

export async function createOrder(input: CreateOrderInput): Promise<OrderView> {
  const db = supabaseAdmin();
  const { lines, totalInr } = await priceLines(input.lines);

  const { data: order, error } = await db
    .from('orders')
    .insert({
      customer_name: input.customerName,
      customer_phone: input.customerPhone || null,
      notes: input.notes || null,
      total_inr: totalInr,
    })
    .select()
    .single();
  if (error) throw error;

  const { error: itemsError } = await db
    .from('order_items')
    .insert(lines.map((line) => ({ ...line, order_id: (order as OrderRow).id })));
  if (itemsError) {
    await db.from('orders').delete().eq('id', (order as OrderRow).id);
    throw itemsError;
  }

  return getOrder((order as OrderRow).id) as Promise<OrderView>;
}

export async function getOrder(id: string): Promise<OrderView | null> {
  const { data, error } = await supabaseAdmin().from('orders').select(ORDER_SELECT).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? toOrderView(data as OrderWithItemsRow) : null;
}

export async function getOrderRow(id: string): Promise<OrderRow | null> {
  const { data, error } = await supabaseAdmin().from('orders').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return (data as OrderRow | null) ?? null;
}

export async function findOrderByMerchantId(merchantOrderId: string): Promise<OrderRow | null> {
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select('*')
    .eq('phonepe_merchant_order_id', merchantOrderId)
    .maybeSingle();
  if (error) throw error;
  return (data as OrderRow | null) ?? null;
}

export async function setMerchantOrderId(orderId: string, merchantOrderId: string): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('orders')
    .update({ phonepe_merchant_order_id: merchantOrderId, updated_at: new Date().toISOString() })
    .eq('id', orderId);
  if (error) throw error;
}

/** Atomically marks paid and assigns the next IST daily token. Safe to call twice. */
export async function markOrderPaid(orderId: string, transactionId?: string): Promise<void> {
  const { error } = await supabaseAdmin().rpc('mark_order_paid', {
    p_order_id: orderId,
    p_transaction_id: transactionId ?? null,
  });
  if (error) throw error;
}

/** Marks a pending payment failed. Never downgrades a paid order. */
export async function markOrderFailed(orderId: string): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('orders')
    .update({ status: ORDER_STATUS.failed, payment_status: PAYMENT_STATUS.failed, updated_at: new Date().toISOString() })
    .eq('id', orderId)
    .neq('payment_status', PAYMENT_STATUS.paid);
  if (error) throw error;
}

/** Moves an order one kitchen step (paid → preparing → ready). */
export async function advanceKitchenStatus(orderId: string, target: OrderStatus): Promise<OrderView> {
  const current = await getOrderRow(orderId);
  if (!current) throw new Error('Order not found');
  const allowedTarget = target === ORDER_STATUS.delivered
    ? current.status === ORDER_STATUS.ready
    : NEXT_KITCHEN_STATUS[current.status] === target;
  if (!allowedTarget) {
    throw new Error(`Cannot move an order from ${current.status} to ${target}`);
  }
  const now = new Date().toISOString();
  const stamp = target === ORDER_STATUS.preparing ? { preparing_at: now } : target === ORDER_STATUS.ready ? { ready_at: now } : {};
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .update({ status: target, updated_at: now, ...stamp })
    .eq('id', orderId)
    .eq('status', current.status)
    .select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('Order status changed. Refresh and try again.');
  return getOrder(orderId) as Promise<OrderView>;
}
