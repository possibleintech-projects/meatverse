import { PAYMENT_METHOD } from '@/constants/orders';
import type { OrderView } from '@/types/checkout';
import type { OrderWithItemsRow } from '@/types/db';

export const ORDER_SELECT = '*, order_items(*)';

export function toOrderView(row: OrderWithItemsRow): OrderView {
  return {
    id: row.id,
    tokenNumber: row.token_number,
    tokenDate: row.token_date,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    notes: row.notes,
    status: row.status,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method ?? PAYMENT_METHOD.phonepe,
    totalInr: row.total_inr,
    paidAt: row.paid_at,
    preparingAt: row.preparing_at,
    readyAt: row.ready_at,
    createdAt: row.created_at,
    items: (row.order_items ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      categoryName: item.category_name,
      unitPriceInr: item.unit_price_inr,
      qty: item.qty,
      addons: item.addons ?? [],
      lineTotalInr: item.line_total_inr,
    })),
  };
}
