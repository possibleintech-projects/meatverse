import type { AddonRow, CategoryRow, ItemRow } from '@/types/db';
import type { OrderView } from '@/types/checkout';

export type RevenuePreset = 'today' | 'yesterday' | 'week' | 'month' | 'year' | 'custom';

export type ChartPoint = { key: string; label: string; detail: string; value: number; orders: number };

export type RankedRow = { name: string; revenue: number; qty: number };

export type RevenueStats = {
  revenue: number;
  orders: number;
  avgOrder: number;
  itemsSold: number;
  granularity: 'hour' | 'day' | 'month';
  timeline: ChartPoint[];
  peakHours: ChartPoint[];
  topDishes: RankedRow[];
  categories: RankedRow[];
};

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

export type CountRow = { label: string; value: number; tone?: import('@/lib/admin/tones').Tone };

export type DashboardStats = {
  live: { queue: number; preparing: number; readyToday: number; longestWaitMin: number | null };
  statusRows: CountRow[];
  payments: { paid: number; pending: number; failed: number; successRate: number | null; lostInr: number };
  kitchen: { avgWaitMin: number | null; avgPrepMin: number | null; avgTotalMin: number | null };
  menu: { categories: [number, number]; dishes: [number, number]; addons: [number, number]; unsold: string[] };
};

export type RecheckOutcome = 'paid' | 'failed' | 'pending' | 'amount_mismatch' | 'skipped' | 'error';

/** One order: { outcome }. All unpaid: counts per outcome (null when an automatic run was skipped). */
export type RecheckResult = { outcome: RecheckOutcome } | (Record<RecheckOutcome, number> & { checked: number }) | null;

export type CustomerSummary = {
  phone: string;
  name: string;
  visits: number;
  lastOrderAt: string;
  spendInr: number;
};

export type CustomerList = {
  customers: CustomerSummary[];
  untrackedCount: number;
};

export type CustomerDetail = CustomerSummary & { orders: OrderView[] };
