import 'server-only';
import { NEXT_KITCHEN_STATUS, ORDER_STATUS, PAYMENT_STATUS, READY_DISPLAY_MINUTES, RECENT_READY_SECONDS } from '@/constants/orders';
import { ORDER_SELECT, toOrderView } from '@/lib/db/order-map';
import { priceLines } from '@/lib/db/order-pricing';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { istDate, istDayBounds } from '@/lib/time/ist';
import type { CreateOrderInput, DisplayBoard, OrderStatus, OrderView } from '@/types/checkout';
import type { OrderRow, OrderWithItemsRow } from '@/types/db';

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

async function listByStatus(statuses: OrderStatus[], orderColumn: keyof OrderRow, ascending: boolean): Promise<OrderView[]> {
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(ORDER_SELECT)
    .in('status', statuses)
    .order(orderColumn, { ascending })
    .limit(200);
  if (error) throw error;
  return (data as OrderWithItemsRow[]).map(toOrderView);
}

/** Today's (IST) ready orders, newest first. The list empties itself at midnight; revenue keeps history. */
async function listReadyToday(): Promise<OrderView[]> {
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(ORDER_SELECT)
    .eq('status', ORDER_STATUS.ready)
    .eq('token_date', istDate())
    .order('ready_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  return (data as OrderWithItemsRow[]).map(toOrderView);
}

/**
 * Today's (IST) kitchen queue: paid + preparing, oldest payment first. Tokens restart daily, so an
 * unfinished order from an earlier day would clash with today's numbers; it drops off at midnight like
 * the ready list. The row is untouched, so revenue and the order history still count it.
 */
async function listQueueToday(): Promise<OrderView[]> {
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(ORDER_SELECT)
    .in('status', [ORDER_STATUS.paid, ORDER_STATUS.preparing])
    .eq('token_date', istDate())
    .order('paid_at', { ascending: true })
    .limit(200);
  if (error) throw error;
  return (data as OrderWithItemsRow[]).map(toOrderView);
}

/** Kitchen screen: today's FIFO queue plus today's ready orders. Everything resets at IST midnight. */
export async function listLiveOrders(): Promise<OrderView[]> {
  const [queue, ready] = await Promise.all([listQueueToday(), listReadyToday()]);
  return [...queue, ...ready];
}

export function listPaymentIssues(): Promise<OrderView[]> {
  return listByStatus([ORDER_STATUS.pendingPayment, ORDER_STATUS.failed], 'created_at', false);
}

/**
 * Revenue = money collected: every paid order (whatever its kitchen status) by IST payment time.
 * Counting by payment, not by "Mark ready", means a forgotten tap never hides collected money.
 */
export async function listRevenue(from: string, to: string): Promise<OrderView[]> {
  const { start, end } = istDayBounds(from, to);
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(ORDER_SELECT)
    .eq('payment_status', PAYMENT_STATUS.paid)
    .gte('paid_at', start)
    .lt('paid_at', end)
    .order('paid_at', { ascending: false })
    .limit(5000);
  if (error) throw error;
  return (data as OrderWithItemsRow[]).map(toOrderView);
}

/** Every order created in the IST range, any status: feeds payment and order-status numbers on the dashboard. */
export async function listOrdersCreated(from: string, to: string): Promise<OrderView[]> {
  const { start, end } = istDayBounds(from, to);
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(ORDER_SELECT)
    .gte('created_at', start)
    .lt('created_at', end)
    .order('created_at', { ascending: false })
    .limit(5000);
  if (error) throw error;
  return (data as OrderWithItemsRow[]).map(toOrderView);
}

/**
 * Today's tokens for the public board. Preparing lists only orders the kitchen has started
 * (paid-but-not-started orders are not shown). Ready tokens drop off after READY_DISPLAY_MINUTES.
 */
export async function getDisplayBoard(): Promise<DisplayBoard> {
  const readySince = new Date(Date.now() - READY_DISPLAY_MINUTES * 60_000).toISOString();
  const recentSince = new Date(Date.now() - RECENT_READY_SECONDS * 1000).toISOString();
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select('token_number, status, ready_at')
    .eq('token_date', istDate())
    .in('status', [ORDER_STATUS.preparing, ORDER_STATUS.ready])
    .order('token_number', { ascending: true });
  if (error) throw error;

  const rows = data as Pick<OrderRow, 'token_number' | 'status' | 'ready_at'>[];
  const tokens = (match: (row: (typeof rows)[number]) => boolean) =>
    rows.filter(match).flatMap((row) => (row.token_number === null ? [] : [row.token_number]));

  const readyRows = rows
    .filter((row) => row.status === ORDER_STATUS.ready && (row.ready_at ?? '') >= readySince)
    .sort((a, b) => (b.ready_at ?? '').localeCompare(a.ready_at ?? ''));
  const numbers = (list: typeof rows) => list.flatMap((row) => (row.token_number === null ? [] : [row.token_number]));

  return {
    preparing: tokens((row) => row.status === ORDER_STATUS.preparing),
    ready: numbers(readyRows),
    recent: numbers(readyRows.filter((row) => (row.ready_at ?? '') >= recentSince)),
  };
}
