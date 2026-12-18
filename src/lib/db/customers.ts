import 'server-only';
import { CHECKOUT_LIMITS, PAYMENT_STATUS } from '@/constants/orders';
import { INDIAN_MOBILE, normalisePhone } from '@/lib/checkout/phone';
import { ORDER_SELECT, toOrderView } from '@/lib/db/order-map';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { CustomerDetail, CustomerList, CustomerSummary } from '@/types/admin';
import type { OrderView } from '@/types/checkout';
import type { OrderWithItemsRow } from '@/types/db';

const PAGE = 1000;

function trackedPhone(value: string | null): string | null {
  if (!value) return null;
  const phone = normalisePhone(value);
  return INDIAN_MOBILE.test(phone) ? phone : null;
}

async function listOrdersWithPhone(): Promise<OrderView[]> {
  const orders: OrderView[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabaseAdmin()
      .from('orders')
      .select(ORDER_SELECT)
      .not('customer_phone', 'is', null)
      .order('created_at', { ascending: false })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    const rows = (data as OrderWithItemsRow[]).map(toOrderView);
    orders.push(...rows);
    if (rows.length < PAGE) break;
  }
  return orders;
}

async function countUntrackedOrders(): Promise<number> {
  const { count, error } = await supabaseAdmin()
    .from('orders')
    .select('id', { count: 'exact', head: true })
    .or('customer_phone.is.null,customer_phone.eq.');
  if (error) throw error;
  return count ?? 0;
}

function toSummary(phone: string, orders: OrderView[]): CustomerSummary {
  const latest = orders[0];
  return {
    phone,
    // A later cash order may have been saved as "Walk-in" with just the phone: keep the last real name.
    name: orders.find((order) => order.customerName !== CHECKOUT_LIMITS.walkInName)?.customerName ?? latest.customerName,
    visits: orders.length,
    lastOrderAt: latest.createdAt,
    spendInr: orders.filter((order) => order.paymentStatus === PAYMENT_STATUS.paid).reduce((sum, order) => sum + order.totalInr, 0),
  };
}

function groupByPhone(orders: OrderView[]): Map<string, OrderView[]> {
  const groups = new Map<string, OrderView[]>();
  for (const order of orders) {
    const phone = trackedPhone(order.customerPhone);
    if (!phone) continue;
    const list = groups.get(phone) ?? [];
    list.push(order);
    groups.set(phone, list);
  }
  return groups;
}

/** Customers keyed by 10-digit mobile. Orders with no usable phone are counted separately. */
export async function listCustomers(): Promise<CustomerList> {
  const [orders, untrackedCount] = await Promise.all([listOrdersWithPhone(), countUntrackedOrders()]);
  const customers = [...groupByPhone(orders).entries()]
    .map(([phone, list]) => toSummary(phone, list))
    .sort((a, b) => b.lastOrderAt.localeCompare(a.lastOrderAt));
  return { customers, untrackedCount };
}

/** Full order history for one normalised mobile, newest first. */
export async function getCustomer(phone: string): Promise<CustomerDetail | null> {
  const key = trackedPhone(phone);
  if (!key) return null;
  const orders = (await listOrdersWithPhone()).filter((order) => trackedPhone(order.customerPhone) === key);
  if (orders.length === 0) return null;
  return { ...toSummary(key, orders), orders };
}
