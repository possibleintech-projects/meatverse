import { ADMIN_CUSTOMER_COPY } from '@/constants/admin-customers';
import { ADMIN_PDF_COPY } from '@/constants/admin-pdf';
import { ORDER_STATUS_LABEL } from '@/constants/orders';
import { averagePaidOrder, usualDishes } from '@/lib/admin/customer-stats';
import { formatPhone } from '@/lib/checkout/phone';
import { formatPrice } from '@/lib/menu/format-price';
import { createReport } from '@/lib/pdf/document';
import { orderItems, paymentLabel } from '@/lib/pdf/order-text';
import { formatIstDateTime, istDate } from '@/lib/time/ist';
import type { CustomerDetail } from '@/types/admin';

const copy = ADMIN_PDF_COPY.customer;

/** One customer's profile and every order they placed, newest first, as on their page. */
export async function downloadCustomerReport(customer: CustomerDetail): Promise<void> {
  const report = await createReport(customer.name, formatPhone(customer.phone));
  const average = averagePaidOrder(customer.orders);
  const first = customer.orders.at(-1)?.createdAt ?? null;

  report.heading(copy.summary).table({
    head: [ADMIN_CUSTOMER_COPY.paidSpend, ADMIN_CUSTOMER_COPY.columns.visits, ADMIN_CUSTOMER_COPY.averagePaid, ADMIN_CUSTOMER_COPY.firstOrder, ADMIN_CUSTOMER_COPY.lastOrder],
    body: [
      [
        formatPrice(customer.spendInr),
        String(customer.visits),
        average === null ? ADMIN_PDF_COPY.dash : formatPrice(average),
        formatIstDateTime(first),
        formatIstDateTime(customer.lastOrderAt),
      ],
    ],
  });

  const dishes = usualDishes(customer.orders);
  if (dishes.length > 0) {
    report.heading(copy.usual).table({
      head: [ADMIN_PDF_COPY.revenue.qty, ADMIN_PDF_COPY.revenue.dish, ADMIN_PDF_COPY.revenue.category],
      body: dishes.map((dish) => [`${dish.qty}×`, dish.name, dish.categoryName]),
      widths: { 0: 44 },
    });
  }

  const cols = ADMIN_PDF_COPY.columns;
  report.heading(`${copy.history} (${copy.total(customer.orders.length)})`).table({
    head: [cols.date, cols.token, cols.payment, cols.status, cols.items, cols.total],
    body: customer.orders.map((order) => [
      formatIstDateTime(order.createdAt),
      order.tokenNumber ? `#${order.tokenNumber}` : ADMIN_PDF_COPY.dash,
      paymentLabel(order),
      ORDER_STATUS_LABEL[order.status],
      orderItems(order),
      formatPrice(order.totalInr),
    ]),
    right: [5],
    widths: { 0: 92, 1: 44, 2: 50, 3: 84, 5: 56 },
  });
  report.save(copy.file(customer.phone, istDate()));
}
