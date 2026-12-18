import { ADMIN_CUSTOMER_COPY } from '@/constants/admin-customers';
import { ADMIN_PDF_COPY } from '@/constants/admin-pdf';
import { formatPhone } from '@/lib/checkout/phone';
import { formatPrice } from '@/lib/menu/format-price';
import { createReport } from '@/lib/pdf/document';
import { formatIstDateTime, istDate } from '@/lib/time/ist';
import type { CustomerSummary } from '@/types/admin';

export type CustomersReportInput = {
  /** Exactly the rows on screen: already searched, filtered and sorted. */
  customers: CustomerSummary[];
  repeatOnly: boolean;
  sortLabel: string;
  query: string;
  untrackedCount: number;
};

const copy = ADMIN_PDF_COPY.customers;

/** The customer list as shown, so a filtered or sorted view prints the same way. */
export async function downloadCustomersReport({ customers, repeatOnly, sortLabel, query, untrackedCount }: CustomersReportInput): Promise<void> {
  const search = query.trim();
  const subtitle = [repeatOnly ? copy.repeat : copy.all, copy.sorted(sortLabel), search ? copy.matching(search) : '']
    .filter(Boolean)
    .join(', ');
  const report = await createReport(copy.title, subtitle);
  const cols = ADMIN_PDF_COPY.columns;
  const heads = ADMIN_CUSTOMER_COPY.columns;
  const spend = customers.reduce((sum, customer) => sum + customer.spendInr, 0);
  const visits = customers.reduce((sum, customer) => sum + customer.visits, 0);

  report.table({
    head: [cols.number, heads.customer, cols.phone, heads.visits, heads.lastOrder, heads.spend],
    body: customers.map((customer, index) => [
      String(index + 1),
      customer.name,
      formatPhone(customer.phone),
      String(customer.visits),
      formatIstDateTime(customer.lastOrderAt),
      formatPrice(customer.spendInr),
    ]),
    foot: ['', copy.total(customers.length), '', String(visits), '', formatPrice(spend)],
    right: [0, 3, 5],
    widths: { 0: 28, 2: 86, 3: 44, 4: 100, 5: 70 },
  });
  if (untrackedCount > 0) report.note(ADMIN_CUSTOMER_COPY.untracked(untrackedCount));
  report.save(copy.file(istDate()));
}
