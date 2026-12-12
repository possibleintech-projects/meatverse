import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { CreateOrderInput } from '@/types/checkout';
import type { AddonRow, CategoryRow, ItemRow, SelectedAddon } from '@/types/db';

export type PricedLine = {
  menu_item_id: string;
  name: string;
  category_name: string;
  unit_price_inr: number;
  qty: number;
  addons: SelectedAddon[];
  line_total_inr: number;
};

type ItemWithCategory = ItemRow & { menu_categories: Pick<CategoryRow, 'name' | 'is_active'> | null };

/**
 * Re-prices the cart from the database. Client prices are never trusted.
 * Rejects inactive dishes, inactive categories and add-ons that do not apply.
 */
export async function priceLines(lines: CreateOrderInput['lines']): Promise<{ lines: PricedLine[]; totalInr: number }> {
  const db = supabaseAdmin();
  const itemIds = [...new Set(lines.map((line) => line.itemId))];
  const addonIds = [...new Set(lines.flatMap((line) => line.addonIds))];

  const [items, addons] = await Promise.all([
    db.from('menu_items').select('*, menu_categories(name, is_active)').in('id', itemIds),
    addonIds.length > 0 ? db.from('menu_addons').select('*').in('id', addonIds) : Promise.resolve({ data: [], error: null }),
  ]);
  if (items.error) throw items.error;
  if (addons.error) throw addons.error;

  const itemMap = new Map((items.data as ItemWithCategory[]).map((row) => [row.id, row]));
  const addonMap = new Map((addons.data as AddonRow[]).map((row) => [row.id, row]));

  const priced = lines.map((line): PricedLine => {
    const item = itemMap.get(line.itemId);
    if (!item || !item.is_active || !item.menu_categories?.is_active) {
      throw new Error('A dish in your order is no longer available. Please refresh and try again.');
    }
    const selected = [...new Set(line.addonIds)].map((id): SelectedAddon => {
      const addon = addonMap.get(id);
      const applies = addon && addon.is_enabled && (addon.category_id === null || addon.category_id === item.category_id);
      if (!addon || !applies) throw new Error('An option in your order is no longer available.');
      return { id: addon.id, label: addon.label, priceInr: addon.price_inr };
    });
    const unit = item.price_inr + selected.reduce((sum, addon) => sum + addon.priceInr, 0);
    return {
      menu_item_id: item.id,
      name: item.name,
      category_name: item.menu_categories.name,
      unit_price_inr: unit,
      qty: line.qty,
      addons: selected,
      line_total_inr: unit * line.qty,
    };
  });

  return { lines: priced, totalInr: priced.reduce((sum, line) => sum + line.line_total_inr, 0) };
}
