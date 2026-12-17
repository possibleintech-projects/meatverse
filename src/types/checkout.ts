import type { SelectedAddon } from '@/types/db';

export type OrderStatus = 'pending_payment' | 'paid' | 'preparing' | 'ready' | 'delivered' | 'failed';
export type PaymentStatus = 'pending' | 'paid' | 'failed';
export type PaymentMethod = 'phonepe' | 'cash';

export type CartLine = {
  key: string;
  itemId: string;
  name: string;
  categoryName: string;
  unitPriceInr: number;
  qty: number;
  addons: SelectedAddon[];
};

export type CreateOrderInput = {
  customerName: string;
  customerPhone?: string;
  notes?: string;
  lines: { itemId: string; qty: number; addonIds: string[] }[];
};

type OrderLineView = {
  id: string;
  name: string;
  categoryName: string;
  unitPriceInr: number;
  qty: number;
  addons: SelectedAddon[];
  lineTotalInr: number;
};

export type OrderView = {
  id: string;
  tokenNumber: number | null;
  tokenDate: string | null;
  customerName: string;
  customerPhone: string | null;
  notes: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  totalInr: number;
  paidAt: string | null;
  preparingAt: string | null;
  readyAt: string | null;
  createdAt: string;
  items: OrderLineView[];
};

export type DisplayBoard = {
  /** Oldest first. */
  preparing: number[];
  /** Newest first: ready[0] is the token being called. */
  ready: number[];
  /** Ready within the last minute: highlighted on the TV board. */
  recent: number[];
};

export type ShopState = {
  isOpen: boolean;
};
