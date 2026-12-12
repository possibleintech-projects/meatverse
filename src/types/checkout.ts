import type { SelectedAddon } from '@/types/db';

export type OrderStatus = 'pending_payment' | 'paid' | 'preparing' | 'ready' | 'failed';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

/** A dish or modifier the customer can pick in Order & pay. */
export type OrderOption = {
  id: string;
  name: string;
  priceInr: number;
  note: string;
};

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

export type OrderLineView = {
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
  totalInr: number;
  paidAt: string | null;
  preparingAt: string | null;
  readyAt: string | null;
  createdAt: string;
  items: OrderLineView[];
};

export type DisplayBoard = {
  preparing: number[];
  ready: number[];
};

export type ShopState = {
  isOpen: boolean;
};
