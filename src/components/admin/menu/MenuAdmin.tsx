'use client';

import { adminTitle } from '@/components/admin/menu/fields';
import { useState } from 'react';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { CategoryCard } from '@/components/admin/menu/CategoryCard';
import { AddonRows } from '@/components/admin/menu/AddonRows';
import { NewCategoryForm } from '@/components/admin/menu/NewCategoryForm';
import { QuickAddForm } from '@/components/admin/menu/QuickAddForm';
import { ADMIN_COPY } from '@/constants/admin';
import { useAdminMenu, useMenuAction } from '@/hooks/useAdminMenu';
import { useMenuReorder } from '@/hooks/useMenuReorder';

export function MenuAdmin() {
  const [query, setQuery] = useState('');
  const { data, isError, isPending } = useAdminMenu();
  const { run, isPending: saving } = useMenuAction();
  const { move } = useMenuReorder();
  const categoryIds = data?.categories.map((category) => category.id) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={adminTitle}>{ADMIN_COPY.menuTitle}</h1>
        <NewCategoryForm />
      </div>
      <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_COPY.searchMenu} />
      {isError ? <p className="text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      {isPending ? <div className="h-40 animate-pulse rounded-2xl bg-admin-soft" /> : null}
      <section aria-label={ADMIN_COPY.categories} className="space-y-3">
        <p className="text-xs text-admin-muted">{ADMIN_COPY.reorderHint}</p>
        {data?.categories.map((category, index) => (
          <CategoryCard key={category.id} category={category} query={query} index={index} count={categoryIds.length} onMove={(direction) => move('categories', categoryIds, index, direction)} />
        ))}
      </section>
      {data ? (
        <section aria-labelledby="modifiers-title" className="rounded-2xl border border-admin-line p-4">
          <h2 id="modifiers-title" className="font-display text-2xl font-black uppercase italic">{ADMIN_COPY.modifiers}</h2>
          <p className="text-sm text-admin-muted">{ADMIN_COPY.modifiersHint}</p>
          <AddonRows addons={data.modifiers} run={run} reorderDisabled={Boolean(query.trim())} />
          <div className="mt-3">
            <QuickAddForm label={ADMIN_COPY.addModifier} busy={saving} onAdd={(label, price) => run({ action: 'create', resource: 'addons', values: { category_id: null, label, price_inr: price } }, label)} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
