import type { OrderStatus, PaymentStatus } from '@/types/checkout';

export const ORDER_STATUS = {
  pendingPayment: 'pending_payment',
  paid: 'paid',
  preparing: 'preparing',
  ready: 'ready',
  delivered: 'delivered',
  failed: 'failed',
} as const satisfies Record<string, OrderStatus>;

export const PAYMENT_STATUS = {
  pending: 'pending',
  paid: 'paid',
  failed: 'failed',
} as const satisfies Record<string, PaymentStatus>;

export const PAYMENT_METHOD = {
  phonepe: 'phonepe',
  cash: 'cash',
} as const;

/** Kitchen moves an order one step at a time. */
export const NEXT_KITCHEN_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  paid: 'preparing',
  preparing: 'ready',
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: 'Awaiting payment',
  paid: 'In queue',
  preparing: 'Preparing',
  ready: 'Ready to collect',
  delivered: 'Delivered',
  failed: 'Payment failed',
};

export const POLL_MS = {
  orderStatus: 2000,
  display: 2000,
  adminLive: 3000,
  adminLists: 15000,
  /** Public menu and shop state, so admin edits appear without a refresh. Paused in hidden tabs. */
  menu: 5000,
  shop: 5000,
} as const;

export const STALE_MS = {
  menu: 0,
  shop: 0,
} as const;

/** Ready tokens leave the public display board after this many minutes. */
/** A token that turned ready this recently pulses on the TV board. */
export const RECENT_READY_SECONDS = 60;

export const READY_DISPLAY_MINUTES = 10;

/** India has no daylight saving, so the offset is fixed. */
export const IST = {
  timeZone: 'Asia/Kolkata',
  offset: '+05:30',
} as const;

export const CART_STORAGE_KEY = 'meatverse-cart-v1';
export const RECENT_ORDER_STORAGE_KEY = 'meatverse-recent-order-v1';

export const CHECKOUT_LIMITS = {
  nameMax: 60,
  /** Saved as the customer name when a cash order is added without one. */
  walkInName: 'Walk-in',
  notesMax: 200,
  phoneDigits: 10,
  maxLines: 30,
  maxQty: 99,
} as const;

export const MERCHANT_ORDER_PREFIX = 'MV';
