import 'server-only';
import { cache } from 'react';
import { MENU } from '@/data/menu';
import { bySortOrder, addonToMenuItem, toMenuCategory } from '@/lib/db/menu-map';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase/admin';
import type { AddonRow, CategoryRow, ItemRow } from '@/types/db';
import type { MenuCategory, PublicMenu } from '@/types/menu';

const STATIC_MENU: PublicMenu = { categories: MENU, modifiers: [] };

async function loadActiveMenu(): Promise<PublicMenu> {
  const db = supabaseAdmin();
  const [categories, items, addons] = await Promise.all([
    db.from('menu_categories').select('*').eq('is_active', true),
    db.from('menu_items').select('*').eq('is_active', true),
    db.from('menu_addons').select('*').eq('is_enabled', true),
  ]);
  const error = categories.error ?? items.error ?? addons.error;
  if (error) throw error;

  const itemRows = (items.data as ItemRow[]).sort(bySortOrder);
  const addonRows = (addons.data as AddonRow[]).sort(bySortOrder);
  const built = (categories.data as CategoryRow[])
    .sort(bySortOrder)
    .map((row) =>
      toMenuCategory(
        row,
        itemRows.filter((item) => item.category_id === row.id),
        addonRows.filter((addon) => addon.category_id === row.id),
      ),
    )
    .filter((category) => category.items.length > 0);

  return {
    categories: built,
    modifiers: addonRows.filter((addon) => addon.category_id === null).map(addonToMenuItem),
  };
}

/**
 * Active menu for public pages. Reads Supabase when configured, otherwise the
 * static seed in `src/data/menu.ts`, so the site still renders before the DB exists.
 * Inactive categories and dishes are hidden. Deduplicated per request.
 */
export const getPublicMenu = cache(async (): Promise<PublicMenu> => {
  if (!isSupabaseConfigured()) return STATIC_MENU;
  try {
    return await loadActiveMenu();
  } catch (error) {
    console.error('Menu load failed, using static menu', error);
    return STATIC_MENU;
  }
});

export async function getPublicCategory(slug: string): Promise<MenuCategory | undefined> {
  const { categories } = await getPublicMenu();
  return categories.find((category) => category.slug === slug);
}

/** True when ordering reads from the database (dish ids are real UUIDs). */
export function isOrderingAvailable(): boolean {
  return isSupabaseConfigured();
}
