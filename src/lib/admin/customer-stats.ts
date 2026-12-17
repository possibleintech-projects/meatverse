import { ORDER_STATUS, PAYMENT_STATUS } from '@/constants/orders';
import type { CustomerSummary } from '@/types/admin';
import type { OrderView } from '@/types/checkout';

const USUAL_DISHES = 5;

export type CustomerSort = 'recent' | 'visits' | 'spend';

export const isRepeat = (customer: CustomerSummary): boolean => customer.visits > 1;

/** Name or phone. Spaces in a typed number are ignored, so "98765 43210" finds 9876543210. */
export function matchesCustomer(customer: CustomerSummary, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const digits = q.replace(/[\s-]/g, '');
  return customer.name.toLowerCase().includes(q) || customer.phone.includes(digits);
}

/** Ties fall back to the latest order. */
export function sortCustomers(customers: CustomerSummary[], sort: CustomerSort): CustomerSummary[] {
  const latest = (a: CustomerSummary, b: CustomerSummary) => b.lastOrderAt.localeCompare(a.lastOrderAt);
  if (sort === 'visits') return customers.toSorted((a, b) => b.visits - a.visits || latest(a, b));
  if (sort === 'spend') return customers.toSorted((a, b) => b.spendInr - a.spendInr || latest(a, b));
  return customers.toSorted(latest);
}

/** Average of paid orders, or null when nothing has been paid yet. */
export function averagePaidOrder(orders: OrderView[]): number | null {
  const paid = orders.filter((order) => order.paymentStatus === PAYMENT_STATUS.paid);
  return paid.length > 0 ? Math.round(paid.reduce((sum, order) => sum + order.totalInr, 0) / paid.length) : null;
}

export type UsualDish = { key: string; name: string; categoryName: string; qty: number };

/** Dishes ordered most, ignoring checkouts that never reached the kitchen. */
export function usualDishes(orders: OrderView[]): UsualDish[] {
  const dishes = new Map<string, UsualDish>();
  for (const order of orders) {
    if (order.status === ORDER_STATUS.pendingPayment || order.status === ORDER_STATUS.failed) continue;
    for (const item of order.items) {
      const key = `${item.categoryName}::${item.name}`;
      const dish = dishes.get(key) ?? { key, name: item.name, categoryName: item.categoryName, qty: 0 };
      dish.qty += item.qty;
      dishes.set(key, dish);
    }
  }
  return [...dishes.values()].sort((a, b) => b.qty - a.qty).slice(0, USUAL_DISHES);
}
