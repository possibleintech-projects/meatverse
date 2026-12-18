import { SITE } from '@/constants/site';

/** Copy and layout for the admin PDF downloads (revenue, customer list, one customer). */
export const ADMIN_PDF_COPY = {
  download: 'Download PDF',
  tagline: SITE.tagline,
  footer: `${SITE.name}, Dindigul`,
  failed: 'Could not make the PDF',
  failedHint: 'Check your connection and try again.',
  generated: (when: string) => `Generated ${when} IST`,
  page: (page: number, pages: number) => `Page ${page} of ${pages}`,
  none: 'None in this period.',
  dash: '—',
  revenue: {
    title: 'Revenue report',
    file: (from: string, to: string) => (from === to ? `meatverse-revenue-${from}.pdf` : `meatverse-revenue-${from}-to-${to}.pdf`),
    summary: 'Summary',
    metric: 'Metric',
    thisPeriod: 'This period',
    change: 'Change',
    topDishes: 'Top dishes',
    categories: 'Revenue by category',
    orders: 'Paid orders',
    dish: 'Dish',
    category: 'Category',
    qty: 'Qty',
    amount: 'Revenue',
  },
  customers: {
    title: 'Customers',
    file: (day: string) => `meatverse-customers-${day}.pdf`,
    all: 'All customers',
    repeat: 'Repeat customers',
    sorted: (sort: string) => `sorted by ${sort.toLowerCase()}`,
    matching: (query: string) => `matching “${query}”`,
    total: (count: number) => `${count} ${count === 1 ? 'customer' : 'customers'}`,
  },
  customer: {
    file: (phone: string, day: string) => `meatverse-customer-${phone}-${day}.pdf`,
    summary: 'Summary',
    usual: 'Orders most',
    history: 'Order history',
    total: (count: number) => `${count} ${count === 1 ? 'order' : 'orders'}`,
  },
  columns: {
    number: '#',
    token: 'Token',
    date: 'Date',
    paidAt: 'Paid at',
    customer: 'Customer',
    phone: 'Phone',
    payment: 'Payment',
    status: 'Status',
    items: 'Items',
    total: 'Total',
  },
} as const;

/** RGB copies of the brand and admin tokens in globals.css (jsPDF cannot read CSS variables). Keep in step. */
export const PDF_COLOR = {
  black: [0, 0, 0],
  white: [255, 255, 255],
  ink: [10, 10, 10],
  muted: [82, 82, 82],
  /** --color-muted: grey text on the black header band. */
  mutedOnBlack: [163, 163, 163],
  line: [229, 229, 229],
  soft: [245, 245, 245],
  red: [225, 6, 0],
  lime: [140, 222, 31],
} as const satisfies Record<string, readonly [number, number, number]>;

export const PDF_LAYOUT = {
  margin: 40,
  footer: 24,
  font: 'Inter',
} as const;
