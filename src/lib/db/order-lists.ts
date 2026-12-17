import 'server-only';
import { ORDER_STATUS, PAYMENT_STATUS, READY_DISPLAY_MINUTES, RECENT_READY_SECONDS } from '@/constants/orders';
import { ORDER_SELECT, toOrderView } from '@/lib/db/order-map';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { istDate, istDayBounds } from '@/lib/time/ist';
import type { DisplayBoard, OrderStatus, OrderView } from '@/types/checkout';
import type { OrderRow, OrderWithItemsRow } from '@/types/db';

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

/** Today's kitchen queue: paid + preparing, oldest token first. */
async function listQueueToday(): Promise<OrderView[]> {
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(ORDER_SELECT)
    .in('status', [ORDER_STATUS.paid, ORDER_STATUS.preparing])
    .eq('token_date', istDate())
    .order('token_number', { ascending: true })
    .limit(200);
  if (error) throw error;
  return (data as OrderWithItemsRow[]).map(toOrderView);
}

async function listDeliveredToday(): Promise<OrderView[]> {
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(ORDER_SELECT)
    .eq('status', ORDER_STATUS.delivered)
    .eq('token_date', istDate())
    .order('updated_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  return (data as OrderWithItemsRow[]).map(toOrderView);
}

/** Kitchen screen: today's FIFO queue, ready orders, and delivered orders. */
export async function listLiveOrders(): Promise<OrderView[]> {
  const [queue, ready, delivered] = await Promise.all([listQueueToday(), listReadyToday(), listDeliveredToday()]);
  return [...queue, ...ready, ...delivered];
}

export function listPaymentIssues(): Promise<OrderView[]> {
  return listByStatus([ORDER_STATUS.pendingPayment, ORDER_STATUS.failed], 'created_at', false);
}

/** Revenue = money collected: every paid order by IST payment time. */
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

/** Every order created in the IST range, any status. */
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

/** Today's tokens for the public board. */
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
