'use client';

import { useState } from 'react';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { CategoryCard } from '@/components/admin/menu/CategoryCard';
import { EditableRow } from '@/components/admin/menu/EditableRow';
import { NewCategoryForm } from '@/components/admin/menu/NewCategoryForm';
import { QuickAddForm } from '@/components/admin/menu/QuickAddForm';
import { ADMIN_COPY } from '@/constants/admin';
import { useAdminMenu, useMenuMutation } from '@/hooks/useAdminMenu';

export function MenuAdmin() {
  const [query, setQuery] = useState('');
  const { data, isError, isPending } = useAdminMenu();
  const mutate = useMenuMutation();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-black uppercase italic">{ADMIN_COPY.menuTitle}</h1>
        <NewCategoryForm />
      </div>
      <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_COPY.searchMenu} />
      {isError ? <p className="text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      {isPending ? <div className="h-40 animate-pulse rounded-2xl bg-admin-soft" /> : null}
      <section aria-label={ADMIN_COPY.categories} className="space-y-3">
        {data?.categories.map((category) => (
          <CategoryCard key={category.id} category={category} query={query} />
        ))}
      </section>
      {data ? (
        <section aria-labelledby="modifiers-title" className="rounded-2xl border border-admin-line p-4">
          <h2 id="modifiers-title" className="font-display text-2xl font-black uppercase italic">{ADMIN_COPY.modifiers}</h2>
          <p className="text-sm text-admin-muted">{ADMIN_COPY.modifiersHint}</p>
          <ul className="mt-2 divide-y divide-admin-line">
            {data.modifiers.map((modifier) => (
              <EditableRow
                key={modifier.id}
                name={modifier.label}
                priceInr={modifier.price_inr}
                note={modifier.note}
                active={modifier.is_enabled}
                onSave={({ name, ...rest }) => mutate.mutate({ action: 'update', resource: 'addons', id: modifier.id, values: { ...rest, ...(name ? { label: name } : {}) } })}
                onToggle={(next) => mutate.mutate({ action: 'update', resource: 'addons', id: modifier.id, values: { is_enabled: next } })}
                onDelete={() => mutate.mutate({ action: 'delete', resource: 'addons', id: modifier.id })}
              />
            ))}
          </ul>
          <div className="mt-3">
            <QuickAddForm label={ADMIN_COPY.addModifier} busy={mutate.isPending} onAdd={(label, price) => mutate.mutate({ action: 'create', resource: 'addons', values: { category_id: null, label, price_inr: price } })} />
          </div>
          {mutate.isError ? <p role="alert" className="mt-2 text-sm text-neon-deep">{mutate.error.message}</p> : null}
        </section>
      ) : null}
    </div>
  );
}
