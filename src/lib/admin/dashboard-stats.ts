import { ORDER_STATUS, ORDER_STATUS_LABEL } from '@/constants/orders';
import { istDate } from '@/lib/time/ist';
import type { AdminMenu, DashboardStats } from '@/types/admin';
import type { OrderView } from '@/types/checkout';

const minutesBetween = (from: string | null, to: string | null) =>
  from && to ? (new Date(to).getTime() - new Date(from).getTime()) / 60_000 : null;

function average(values: (number | null)[]): number | null {
  const valid = values.filter((value): value is number => value !== null && value >= 0);
  return valid.length ? Math.round(valid.reduce((sum, value) => sum + value, 0) / valid.length) : null;
}

const dishKey = (category: string, name: string) => `${category}::${name}`.toLowerCase();

type DashboardInput = {
  live: OrderView[];
  created: OrderView[];
  /** Paid orders in the range (revenue), any kitchen status. */
  paidOrders: OrderView[];
  menu?: AdminMenu;
  now?: number;
};

/** Pure aggregation for the dashboard: live snapshot, order/payment funnel, kitchen speed, menu health. */
export function buildDashboardStats({ live, created, paidOrders, menu, now = Date.now() }: DashboardInput): DashboardStats {
  const today = istDate();
  const queue = live.filter((order) => order.status === ORDER_STATUS.paid);
  const waitStart = (order: OrderView) => order.paidAt ?? order.createdAt;
  const oldestPaid = queue.reduce<string | null>((oldest, order) => {
    const at = waitStart(order);
    return !oldest || at < oldest ? at : oldest;
  }, null);

  const count = (status: string) => created.filter((order) => order.status === status).length;
  const statusRows = (
    [
      [ORDER_STATUS.paid, 'amber'],
      [ORDER_STATUS.preparing, 'red'],
      [ORDER_STATUS.ready, 'green'],
      [ORDER_STATUS.delivered, 'green'],
      [ORDER_STATUS.pendingPayment, 'ink'],
      [ORDER_STATUS.failed, 'red'],
    ] as const
  ).map(([status, tone]) => ({ label: ORDER_STATUS_LABEL[status], value: count(status), tone }));

  const pending = count(ORDER_STATUS.pendingPayment);
  const failed = count(ORDER_STATUS.failed);
  const paid = created.length - pending - failed;
  const lostInr = created
    .filter((order) => order.status === ORDER_STATUS.pendingPayment || order.status === ORDER_STATUS.failed)
    .reduce((sum, order) => sum + order.totalInr, 0);

  const sold = new Set(paidOrders.flatMap((order) => order.items.map((item) => dishKey(item.categoryName, item.name))));
  const liveCategories = menu?.categories.filter((category) => category.is_active) ?? [];
  const liveDishes = liveCategories.flatMap((category) => category.items.filter((item) => item.is_active).map((item) => ({ category: category.name, name: item.name })));
  const allDishes = menu?.categories.flatMap((category) => category.items) ?? [];
  const allAddons = [...(menu?.categories.flatMap((category) => category.addons) ?? []), ...(menu?.modifiers ?? [])];

  return {
    live: {
      queue: queue.length,
      preparing: live.filter((order) => order.status === ORDER_STATUS.preparing).length,
      readyToday: live.filter((order) => order.status === ORDER_STATUS.ready && order.tokenDate === today).length,
      longestWaitMin: oldestPaid ? Math.max(0, Math.round((now - new Date(oldestPaid).getTime()) / 60_000)) : null,
    },
    statusRows,
    payments: { paid, pending, failed, successRate: created.length ? Math.round((paid / created.length) * 100) : null, lostInr },
    kitchen: {
      avgWaitMin: average(paidOrders.map((order) => minutesBetween(order.paidAt, order.preparingAt))),
      avgPrepMin: average(paidOrders.map((order) => minutesBetween(order.preparingAt, order.readyAt))),
      avgTotalMin: average(paidOrders.map((order) => minutesBetween(order.paidAt, order.readyAt))),
    },
    menu: {
      categories: [liveCategories.length, menu?.categories.length ?? 0],
      dishes: [liveDishes.length, allDishes.length],
      addons: [allAddons.filter((addon) => addon.is_enabled).length, allAddons.length],
      unsold: liveDishes.filter((dish) => !sold.has(dishKey(dish.category, dish.name))).map((dish) => `${dish.name} · ${dish.category}`),
    },
  };
}
