import type { AddonRow } from '@/types/db';

export type CashDraftLine = {
  key: string;
  itemId: string;
  name: string;
  categoryId: string;
  qty: number;
  addonIds: string[];
  unitPriceInr: number;
};

export function lineTotal(line: CashDraftLine, addons: AddonRow[]): number {
  const extras = addons.filter((addon) => line.addonIds.includes(addon.id)).reduce((sum, addon) => sum + addon.price_inr, 0);
  return (line.unitPriceInr + extras) * line.qty;
}

