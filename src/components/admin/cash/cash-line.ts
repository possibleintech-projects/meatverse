import { CHECKOUT_LIMITS } from '@/constants/orders';
import type { AdminCategory, AdminMenu } from '@/types/admin';
import type { AddonRow, ItemRow } from '@/types/db';

export type CashDraftLine = {
  key: string;
  itemId: string;
  name: string;
  categoryId: string;
  categoryName: string;
  qty: number;
  addonIds: string[];
  unitPriceInr: number;
};

export function lineTotal(line: CashDraftLine, addons: AddonRow[]): number {
  const extras = addons.filter((addon) => line.addonIds.includes(addon.id)).reduce((sum, addon) => sum + addon.price_inr, 0);
  return (line.unitPriceInr + extras) * line.qty;
}

/** Enabled add-ons of the dish's category, then the enabled global modifiers. */
export function optionsFor(menu: AdminMenu, line: CashDraftLine): AddonRow[] {
  const category = menu.categories.find((row) => row.id === line.categoryId);
  return [...(category?.addons ?? []), ...menu.modifiers].filter((addon) => addon.is_enabled);
}

/** Sets a line's quantity. Zero removes the line. */
export function setLineQty(lines: CashDraftLine[], key: string, qty: number): CashDraftLine[] {
  if (qty <= 0) return lines.filter((line) => line.key !== key);
  return lines.map((line) => (line.key === key ? { ...line, qty: Math.min(CHECKOUT_LIMITS.maxQty, qty) } : line));
}

/** One more of a dish. Joins the line without options, so a customised line is never changed by a tap. */
export function addDish(lines: CashDraftLine[], item: ItemRow, category: AdminCategory, key: string): CashDraftLine[] {
  const plain = lines.find((line) => line.itemId === item.id && line.addonIds.length === 0);
  if (plain) return setLineQty(lines, plain.key, plain.qty + 1);
  if (lines.length >= CHECKOUT_LIMITS.maxLines) return lines;
  return [...lines, { key, itemId: item.id, name: item.name, categoryId: category.id, categoryName: category.name, qty: 1, addonIds: [], unitPriceInr: item.price_inr }];
}

/** One fewer of a dish, taken from the line added last. */
export function removeDish(lines: CashDraftLine[], itemId: string): CashDraftLine[] {
  const last = lines.findLast((line) => line.itemId === itemId);
  return last ? setLineQty(lines, last.key, last.qty - 1) : lines;
}

export function toggleAddon(lines: CashDraftLine[], key: string, addonId: string): CashDraftLine[] {
  return lines.map((line) => {
    if (line.key !== key) return line;
    const on = line.addonIds.includes(addonId);
    return { ...line, addonIds: on ? line.addonIds.filter((id) => id !== addonId) : [...line.addonIds, addonId] };
  });
}

export function dishQty(lines: CashDraftLine[], itemId?: string): number {
  return lines.filter((line) => !itemId || line.itemId === itemId).reduce((sum, line) => sum + line.qty, 0);
}
