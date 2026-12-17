'use client';

import { useState } from 'react';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { adminButton } from '@/components/admin/menu/fields';
import { ADMIN_COPY } from '@/constants/admin';
import { formatPrice } from '@/lib/menu/format-price';
import type { AdminMenu } from '@/types/admin';
import type { ItemRow } from '@/types/db';

type CashDishPickerProps = {
  menu: AdminMenu;
  onAdd: (item: ItemRow, categoryId: string) => void;
};

export function CashDishPicker({ menu, onAdd }: CashDishPickerProps) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const groups = menu.categories
    .filter((category) => category.is_active)
    .map((category) => ({
      category,
      items: category.items.filter((item) => item.is_active && (!q || item.name.toLowerCase().includes(q) || category.name.toLowerCase().includes(q))),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <section className="space-y-3">
      <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_COPY.searchMenu} />
      {groups.length === 0 ? <p className="text-sm text-admin-muted">{ADMIN_COPY.noLiveDishes}</p> : null}
      {groups.map(({ category, items }) => (
        <div key={category.id}>
          <h2 className="mb-1.5 text-xs font-semibold text-admin-muted md:text-sm">{category.name}</h2>
          <ul className="divide-y divide-admin-line rounded-2xl border border-admin-line bg-admin-bg">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-admin-muted">{formatPrice(item.price_inr)}</p>
                </div>
                <button type="button" onClick={() => onAdd(item, category.id)} className={`${adminButton} border border-admin-ink text-admin-ink hover:bg-admin-ink hover:text-admin-bg`}>
                  {ADMIN_COPY.addDish}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
