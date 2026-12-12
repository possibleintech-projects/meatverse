import type { AddonRow, CategoryRow, ItemRow } from '@/types/db';
import type { OrderView } from '@/types/checkout';

export type AdminOrdersView = 'live' | 'payments' | 'revenue';

export type RevenuePreset = 'today' | 'week' | 'month' | 'year' | 'custom';

export type RevenueSummary = {
  orders: OrderView[];
  totalInr: number;
  count: number;
};

export type AdminCategory = CategoryRow & { items: ItemRow[]; addons: AddonRow[] };

export type AdminMenu = {
  categories: AdminCategory[];
  modifiers: AddonRow[];
};
