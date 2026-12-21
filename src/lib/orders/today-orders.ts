import { ORDER_STATUS } from '@/constants/orders';
import type { OrderStatus, OrderView } from '@/types/checkout';
import type { CartLine } from '@/types/checkout';
import { cartUnitPrice } from '@/lib/checkout/cart-store';

export const TODAY_ORDERS_STORAGE_KEY = 'meatverse-todays-orders-v1';
/** Order to pay again from checkout: { orderId, day, cart }. v1 held a bare id with no day or cart, and is discarded. */
export const RESUME_ORDER_STORAGE_KEY = 'meatverse-resume-order-v2';
const LEGACY_RESUME_ORDER_STORAGE_KEY = 'meatverse-resume-order-id-v1';
export const TODAY_ORDERS_CHANGED_EVENT = 'meatverse:today-orders-changed';

export type TodayOrder = {
  id: string;
  kind: 'draft' | 'order';
  createdAt: string;
  totalInr: number;
  status: OrderStatus | 'draft';
  cartLines: CartLine[];
  paymentRedirectUrl?: string;
  items: { id: string; name: string; qty: number; unitPriceInr: number; lineTotalInr: number; addons: string[] }[];
};

const localDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function validOrder(value: unknown): value is TodayOrder {
  if (!value || typeof value !== 'object') return false;
  const order = value as Partial<TodayOrder>;
  return typeof order.id === 'string' && (order.kind === undefined || order.kind === 'draft' || order.kind === 'order') && typeof order.createdAt === 'string' && Number.isFinite(Date.parse(order.createdAt))
    && Number.isFinite(order.totalInr) && typeof order.status === 'string' && Array.isArray(order.items) && (order.cartLines === undefined || Array.isArray(order.cartLines))
    && order.items.every((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && Number.isFinite(item.qty) && item.qty > 0
      && Number.isFinite(item.lineTotalInr) && Array.isArray(item.addons));
}

export function readTodayOrders(): TodayOrder[] {
  try {
    const raw = window.localStorage.getItem(TODAY_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      window.localStorage.removeItem(TODAY_ORDERS_STORAGE_KEY);
      return [];
    }
    const today = localDay(new Date());
    const orders = parsed.filter(validOrder)
      .map((order) => ({ ...order, kind: order.kind ?? 'order', cartLines: order.cartLines ?? [], items: order.items.map((item) => ({ ...item, unitPriceInr: Number.isFinite(item.unitPriceInr) ? item.unitPriceInr : item.lineTotalInr / item.qty })) }))
      .filter((order) => localDay(new Date(order.createdAt)) === today);
    if (orders.length !== parsed.length) writeTodayOrders(orders);
    return orders.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  } catch {
    return [];
  }
}

function writeTodayOrders(orders: TodayOrder[]) {
  try {
    window.localStorage.setItem(TODAY_ORDERS_STORAGE_KEY, JSON.stringify(orders));
    window.dispatchEvent(new Event(TODAY_ORDERS_CHANGED_EVENT));
  } catch { /* Storage can be unavailable or full. */ }
}

export function savePendingTodayOrder(orderId: string, totalInr: number, lines: CartLine[]) {
  const createdAt = new Date().toISOString();
  if (localDay(new Date(createdAt)) !== localDay(new Date())) return;
  const stored: TodayOrder = {
    id: orderId, kind: 'order', createdAt, totalInr, status: 'pending_payment', cartLines: lines,
    items: lines.map((line) => ({ id: line.key, name: line.name, qty: line.qty, unitPriceInr: cartUnitPrice(line), lineTotalInr: cartUnitPrice(line) * line.qty, addons: line.addons.map((addon) => addon.label) })),
  };
  const orders = readTodayOrders();
  const draft = orders.find((item) => item.kind === 'draft');
  writeTodayOrders([stored, ...orders.filter((item) => item.id !== orderId && item.id !== draft?.id)]);
}

export function saveCartDraft(lines: CartLine[], totalInr: number) {
  if (lines.length === 0) return;
  const orders = readTodayOrders();
  const draft = orders.find((item) => item.kind === 'draft');
  const createdAt = draft?.createdAt ?? new Date().toISOString();
  const stored: TodayOrder = {
    id: draft?.id ?? `local-draft-${crypto.randomUUID()}`,
    kind: 'draft', createdAt, totalInr, status: 'draft', cartLines: lines,
    items: lines.map((line) => ({ id: line.key, name: line.name, qty: line.qty, unitPriceInr: cartUnitPrice(line), lineTotalInr: cartUnitPrice(line) * line.qty, addons: line.addons.map((addon) => addon.label) })),
  };
  const existing = orders.find((item) => item.id === stored.id);
  if (existing && JSON.stringify(existing) === JSON.stringify(stored)) return;
  writeTodayOrders([stored, ...orders.filter((item) => item.id !== stored.id)]);
}

/** The customer emptied their cart: the saved cart goes too, so it cannot come back later as a stale draft. */
export function deleteCartDraft() {
  const orders = readTodayOrders();
  if (orders.some((item) => item.kind === 'draft')) writeTodayOrders(orders.filter((item) => item.kind !== 'draft'));
}

export function saveTodayOrder(order: OrderView) {
  if (localDay(new Date(order.createdAt)) !== localDay(new Date())) return;
  const stored: TodayOrder = {
    id: order.id, kind: 'order', createdAt: order.createdAt, totalInr: order.totalInr, status: order.status,
    cartLines: order.items.map((item) => {
      const addonIds = item.addons.map((addon) => addon.id);
      return { key: `${item.id}:${[...addonIds].sort().join(',')}`, itemId: item.id, name: item.name, categoryName: item.categoryName, unitPriceInr: item.unitPriceInr, qty: item.qty, addons: item.addons };
    }),
    items: order.items.map((item) => ({ id: item.id, name: item.name, qty: item.qty, unitPriceInr: item.unitPriceInr + item.addons.reduce((sum, addon) => sum + addon.priceInr, 0), lineTotalInr: item.lineTotalInr, addons: item.addons.map((addon) => addon.label) })),
  };
  const orders = readTodayOrders();
  const existing = orders.find((item) => item.id === order.id);
  if (existing?.paymentRedirectUrl) stored.paymentRedirectUrl = existing.paymentRedirectUrl;
  if (existing && JSON.stringify(existing) === JSON.stringify(stored)) return;
  writeTodayOrders([stored, ...orders.filter((item) => item.id !== order.id)]);
}

export function savePaymentRedirect(orderId: string, redirectUrl: string) {
  const orders = readTodayOrders();
  const updated = orders.map((order) => order.id === orderId ? { ...order, paymentRedirectUrl: redirectUrl } : order);
  if (updated.some((order) => order.id === orderId)) writeTodayOrders(updated);
}

export function updateTodayOrderStatus(id: string, status: OrderStatus) {
  const orders = readTodayOrders();
  if (orders.find((order) => order.id === id)?.status === status) return;
  const updated = orders.map((order) => order.id === id ? { ...order, status } : order);
  if (updated.some((order) => order.id === id)) writeTodayOrders(updated);
}

export function clearTodayOrders() { writeTodayOrders([]); }

/* ---------- Resuming an unpaid order from checkout ---------- */

type ResumeRecord = { orderId: string; day: string; cart: string };

/** What was ordered, ignoring prices and line keys: dish, quantity and add-ons. Same cart, same fingerprint. */
function cartFingerprint(lines: CartLine[]): string {
  return lines
    .map((line) => `${line.itemId}x${line.qty}:${line.addons.map((addon) => addon.id).sort().join(',')}`)
    .sort()
    .join('|');
}

export function clearResumeOrder() {
  try {
    window.localStorage.removeItem(RESUME_ORDER_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_RESUME_ORDER_STORAGE_KEY);
  } catch { /* Storage can be unavailable. */ }
}

/** "Complete payment" in Track order: pay this order again, but only for exactly these items, and only today. */
export function setResumeOrder(orderId: string, lines: CartLine[]) {
  try {
    window.localStorage.removeItem(LEGACY_RESUME_ORDER_STORAGE_KEY);
    const record: ResumeRecord = { orderId, day: localDay(new Date()), cart: cartFingerprint(lines) };
    window.localStorage.setItem(RESUME_ORDER_STORAGE_KEY, JSON.stringify(record));
  } catch { /* Checkout then places a fresh order, which is safe. */ }
}

/**
 * The unpaid order checkout may pay instead of creating a new one, or null. The saved record is cleared, so checkout
 * places a fresh order, when it is from another day, the cart no longer matches that order's items (edited, emptied,
 * or a dish left the menu), or that order is no longer waiting for payment.
 */
export function readResumeOrder(lines: CartLine[]): string | null {
  try {
    window.localStorage.removeItem(LEGACY_RESUME_ORDER_STORAGE_KEY);
    const raw = window.localStorage.getItem(RESUME_ORDER_STORAGE_KEY);
    if (!raw) return null;
    const record = JSON.parse(raw) as Partial<ResumeRecord>;
    const tracked = readTodayOrders().find((order) => order.id === record.orderId);
    const valid =
      typeof record.orderId === 'string' &&
      record.day === localDay(new Date()) &&
      record.cart === cartFingerprint(lines) &&
      tracked?.kind === 'order' &&
      tracked.status === ORDER_STATUS.pendingPayment;
    if (valid) return record.orderId as string;
  } catch { /* Unreadable record: fall through and clear it. */ }
  clearResumeOrder();
  return null;
}
