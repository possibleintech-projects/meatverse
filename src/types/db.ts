import type { MenuBadge, TitleLine } from '@/types/menu';
import type { OrderStatus, PaymentMethod, PaymentStatus } from '@/types/checkout';

/** Row shapes as stored in Supabase (snake_case). */
export type AdminRow = {
  id: string;
  email: string;
  password_hash: string;
  name: string | null;
  role: 'admin';
  created_at: string;
};

export type ShopRow = {
  id: number;
  is_open: boolean;
  updated_at: string;
};

export type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  hook: string;
  filter: string;
  menu_image: string;
  dish_image: string;
  photo: string;
  title_lines: TitleLine[];
  food_leads: boolean;
  sort_order: number;
  is_active: boolean;
};

export type ItemRow = {
  id: string;
  category_id: string;
  slug: string;
  name: string;
  price_inr: number;
  note: string;
  badge: MenuBadge | null;
  /** Empty or absent: use the category photo. Absent until the photo migration is applied. */
  photo?: string;
  sort_order: number;
  is_active: boolean;
};

export type AddonRow = {
  id: string;
  category_id: string | null;
  slug: string;
  label: string;
  note: string;
  price_inr: number;
  is_enabled: boolean;
  sort_order: number;
};

export type OrderRow = {
  id: string;
  token_number: number | null;
  token_date: string | null;
  customer_name: string;
  customer_phone: string | null;
  notes: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  total_inr: number;
  phonepe_merchant_order_id: string | null;
  phonepe_transaction_id: string | null;
  paid_at: string | null;
  preparing_at: string | null;
  ready_at: string | null;
  created_at: string;
};

type OrderItemRow = {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  name: string;
  category_name: string;
  unit_price_inr: number;
  qty: number;
  addons: SelectedAddon[];
  line_total_inr: number;
};

export type SelectedAddon = {
  id: string;
  label: string;
  priceInr: number;
};

export type OrderWithItemsRow = OrderRow & { order_items: OrderItemRow[] };
