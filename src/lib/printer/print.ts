import { printBytes } from '@/lib/printer/bluetooth';
import { logoRaster, websiteRaster } from '@/lib/printer/logo';
import { billBytes, kotBytes, testBytes } from '@/lib/printer/receipts';
import type { OrderView } from '@/types/checkout';

/** A bill still prints, without the logo, if the logo image cannot be prepared. */
const logo = () => logoRaster().catch(() => null);
/** Without the icon image, the website prints as plain text. */
const website = () => websiteRaster().catch(() => null);

export async function printBill(order: OrderView): Promise<void> {
  const [logoDots, websiteDots] = await Promise.all([logo(), website()]);
  await printBytes(billBytes(order, logoDots, websiteDots));
}

export function printKot(order: OrderView): Promise<void> {
  return printBytes(kotBytes(order));
}

export async function printTest(): Promise<void> {
  await printBytes(testBytes(await logo()));
}
