'use client';

import { useState } from 'react';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { CashCategoryChips } from '@/components/admin/cash/CashCategoryChips';
import { CashDishTile } from '@/components/admin/cash/CashDishTile';
import { dishQty, type CashDraftLine } from '@/components/admin/cash/cash-line';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import { resolveMedia } from '@/lib/media/url';
import type { AdminCategory, AdminMenu } from '@/types/admin';
import type { ItemRow } from '@/types/db';

type CashDishPickerProps = {
  menu: AdminMenu;
  lines: CashDraftLine[];
  onAdd: (item: ItemRow, category: AdminCategory) => void;
  onRemove: (itemId: string) => void;
};

export function CashDishPicker({ menu, lines, onAdd, onRemove }: CashDishPickerProps) {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const q = query.trim().toLowerCase();

  const live = menu.categories
    .map((category) => ({ ...category, items: category.items.filter((item) => item.is_active) }))
    .filter((category) => category.is_active && category.items.length > 0);
  const groups = live
    .filter((category) => !categoryId || category.id === categoryId)
    .map((category) => ({ category, items: category.items.filter((item) => !q || `${item.name} ${category.name}`.toLowerCase().includes(q)) }))
    .filter((group) => group.items.length > 0);

  // Search always covers the whole menu, so the two filters never combine into a confusing empty list.
  const search = (value: string) => {
    setQuery(value);
    setCategoryId(null);
  };
  const pickCategory = (id: string | null) => {
    setCategoryId(id);
    setQuery('');
  };

  return (
    <div className="space-y-4 md:max-xl:space-y-2">
      <div className="sticky top-14 z-20 -mx-2 space-y-2 bg-admin-canvas px-2 py-2 md:top-16">
        <AdminSearch value={query} onChange={search} placeholder={ADMIN_COPY.searchMenu} />
        <CashCategoryChips layout="row" categories={live} value={categoryId} onChange={pickCategory} className="md:hidden xl:flex" />
      </div>
      <div className="flex items-start gap-3">
        <CashCategoryChips
          layout="rail"
          categories={live}
          value={categoryId}
          onChange={pickCategory}
          className="sticky top-32 hidden max-h-[calc(100dvh-9rem)] w-24 shrink-0 overflow-y-auto [scrollbar-width:none] md:flex xl:hidden"
        />
        <div className="min-w-0 flex-1 space-y-4">
          {groups.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-admin-line p-6 text-center text-sm text-admin-muted">{live.length === 0 ? ADMIN_COPY.noLiveDishes : ADMIN_CASH_COPY.noMatch}</p>
          ) : null}
          {groups.map(({ category, items }) => (
            <section key={category.id} aria-label={category.name}>
              <h2 className="mb-2 text-sm font-semibold">{category.name}</h2>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] xl:grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]">
                {items.map((item) => (
                  <CashDishTile
                    key={item.id}
                    name={item.name}
                    photo={resolveMedia(item.photo || category.photo || category.dish_image || category.menu_image)}
                    priceInr={item.price_inr}
                    qty={dishQty(lines, item.id)}
                    onAdd={() => onAdd(item, category)}
                    onRemove={() => onRemove(item.id)}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
