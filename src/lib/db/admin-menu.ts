import 'server-only';
import { bySortOrder } from '@/lib/db/menu-map';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { AdminMenu } from '@/types/admin';
import type { AddonRow, CategoryRow, ItemRow } from '@/types/db';

export const MENU_TABLES = {
  categories: 'menu_categories',
  items: 'menu_items',
  addons: 'menu_addons',
} as const;

export type MenuTable = (typeof MENU_TABLES)[keyof typeof MENU_TABLES];

/** Full menu for the admin, inactive rows included. */
export async function getAdminMenu(): Promise<AdminMenu> {
  const db = supabaseAdmin();
  const [categories, items, addons] = await Promise.all([
    db.from(MENU_TABLES.categories).select('*'),
    db.from(MENU_TABLES.items).select('*'),
    db.from(MENU_TABLES.addons).select('*'),
  ]);
  const error = categories.error ?? items.error ?? addons.error;
  if (error) throw error;

  const itemRows = (items.data as ItemRow[]).sort(bySortOrder);
  const addonRows = (addons.data as AddonRow[]).sort(bySortOrder);

  return {
    categories: (categories.data as CategoryRow[]).sort(bySortOrder).map((row) => ({
      ...row,
      items: itemRows.filter((item) => item.category_id === row.id),
      addons: addonRows.filter((addon) => addon.category_id === row.id),
    })),
    modifiers: addonRows.filter((addon) => addon.category_id === null),
  };
}

async function nextSortOrder(table: MenuTable, scope?: { column: string; value: string | null }): Promise<number> {
  let query = supabaseAdmin().from(table).select('sort_order').order('sort_order', { ascending: false }).limit(1);
  if (scope) query = scope.value === null ? query.is(scope.column, null) : query.eq(scope.column, scope.value);
  const { data, error } = await query;
  if (error) throw error;
  return ((data?.[0] as { sort_order?: number } | undefined)?.sort_order ?? -1) + 1;
}

export async function insertMenuRow<T>(table: MenuTable, values: Record<string, unknown>, scopeColumn?: string): Promise<T> {
  const scope = scopeColumn ? { column: scopeColumn, value: (values[scopeColumn] as string | null) ?? null } : undefined;
  const sort_order = values.sort_order ?? (await nextSortOrder(table, scope));
  const { data, error } = await supabaseAdmin().from(table).insert({ ...values, sort_order }).select().single();
  if (error) throw error;
  return data as T;
}

export async function updateMenuRow<T>(table: MenuTable, id: string, values: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabaseAdmin()
    .from(table)
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as T;
}

export async function deleteMenuRow(table: MenuTable, id: string): Promise<void> {
  const { error } = await supabaseAdmin().from(table).delete().eq('id', id);
  if (error) throw error;
}

/** Saves a new display order: each id gets its position as sort_order. */
export async function reorderMenuRows(table: MenuTable, ids: string[]): Promise<void> {
  const db = supabaseAdmin();
  const now = new Date().toISOString();
  const results = await Promise.all(ids.map((id, index) => db.from(table).update({ sort_order: index, updated_at: now }).eq('id', id)));
  const failed = results.find((result) => result.error);
  if (failed?.error) throw failed.error;
}
