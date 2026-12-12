import { resolveMedia } from '@/lib/media/url';
import type { AddonRow, CategoryRow, ItemRow } from '@/types/db';
import type { MenuCategory, MenuFilterId, MenuItem } from '@/types/menu';

export function toMenuItem(row: ItemRow): MenuItem {
  return {
    id: row.id,
    name: row.name,
    priceInr: row.price_inr,
    note: row.note,
    ...(row.badge ? { badge: row.badge } : {}),
  };
}

export function addonToMenuItem(row: AddonRow): MenuItem {
  return { id: row.id, name: row.label, priceInr: row.price_inr, note: row.note };
}

export function toMenuCategory(row: CategoryRow, items: ItemRow[], addons: AddonRow[]): MenuCategory {
  return {
    slug: row.slug,
    name: row.name,
    hook: row.hook,
    filter: row.filter as Exclude<MenuFilterId, 'all'>,
    menuImage: resolveMedia(row.menu_image),
    dishImage: resolveMedia(row.dish_image),
    photo: resolveMedia(row.photo),
    titleLines: row.title_lines.length > 0 ? row.title_lines : [{ text: row.name, accent: true }],
    foodLeads: row.food_leads,
    items: items.map(toMenuItem),
    ...(addons.length > 0 ? { addons: addons.map(addonToMenuItem) } : {}),
  };
}

export function bySortOrder<T extends { sort_order: number }>(a: T, b: T): number {
  return a.sort_order - b.sort_order;
}
