import { ADMIN_PRINT_COPY } from '@/constants/admin-print';
import { IST, PAYMENT_METHOD, PAYMENT_STATUS } from '@/constants/orders';
import { SITE } from '@/constants/site';
import { EscPos } from '@/lib/printer/escpos';
import type { Raster } from '@/lib/printer/logo';
import type { OrderView } from '@/types/checkout';

const copy = ADMIN_PRINT_COPY.bill;

const printedAt = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST.timeZone,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const amount = (inr: number) => `${inr}.00`;
const method = (order: OrderView) => (order.paymentMethod === PAYMENT_METHOD.cash ? copy.cash : copy.online);
const when = (order: OrderView) => printedAt.format(new Date(order.paidAt ?? order.createdAt));

function token(doc: EscPos, order: OrderView) {
  doc.align('center').line(copy.token);
  doc.bold(true).size(4).line(order.tokenNumber ? String(order.tokenNumber) : '-').size(1).bold(false);
  doc.line(when(order));
}

/**
 * Customer bill, in the order the shop asked for: logo, name, address, phone, a blank line,
 * big token with date and time, paid or not, items with amounts, total, globe icon + website.
 */
export function billBytes(order: OrderView, logo: Raster | null, website: Raster | null = null): Uint8Array {
  const doc = new EscPos();
  doc.align('center');
  if (logo) doc.raster(logo.data, logo.width, logo.height).line();
  doc.bold(true).size(2).line(SITE.nameUpper).size(1).bold(false);
  for (const line of copy.address) doc.line(line);
  doc.line(copy.phone).line();
  token(doc, order);

  doc.rule();
  const paid = order.paymentStatus === PAYMENT_STATUS.paid;
  doc.bold(true).size(1, 2).line(paid ? copy.paid(method(order)) : copy.notPaid(method(order))).size(1).bold(false);
  doc.rule();

  doc.align('left').bold(true).row(copy.item, copy.amount).bold(false);
  for (const item of order.items) {
    doc.row(`${item.qty} x ${item.name}`, amount(item.lineTotalInr));
    if (item.addons.length > 0) doc.wrapped(`  + ${item.addons.map((addon) => addon.label).join(', ')}`);
  }
  doc.rule();
  doc.bold(true).size(1, 2).row(copy.total, `Rs.${amount(order.totalInr)}`).size(1).bold(false);
  doc.rule();
  doc.align('center');
  if (website) doc.raster(website.data, website.width, website.height).line();
  else doc.line(copy.website);
  return doc.feed(4).bytes();
}

/** Kitchen ticket: token, time, who, then each dish large with its add-ons. No prices. */
export function kotBytes(order: OrderView): Uint8Array {
  const doc = new EscPos();
  doc.align('center').bold(true).size(2).line(ADMIN_PRINT_COPY.kot.title).size(1).bold(false).line();
  token(doc, order);
  doc.line(order.customerName).rule().align('left');
  for (const item of order.items) {
    doc.bold(true).size(1, 2).wrapped(`${item.qty} x ${item.name}`).size(1).bold(false);
    if (item.addons.length > 0) doc.wrapped(`    + ${item.addons.map((addon) => addon.label).join(', ')}`);
  }
  doc.rule();
  if (order.notes) doc.wrapped(`${ADMIN_PRINT_COPY.kot.note}${order.notes}`).rule();
  return doc.feed(4).bytes();
}

export function testBytes(logo: Raster | null): Uint8Array {
  const doc = new EscPos().align('center');
  if (logo) doc.raster(logo.data, logo.width, logo.height).line();
  doc.bold(true).line(ADMIN_PRINT_COPY.test.title).bold(false).wrapped(ADMIN_PRINT_COPY.test.body);
  return doc.feed(4).bytes();
}
