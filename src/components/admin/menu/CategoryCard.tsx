'use client';

import { useState } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import { Toggle } from '@/components/admin/Toggle';
import { EditableRow } from '@/components/admin/menu/EditableRow';
import { QuickAddForm } from '@/components/admin/menu/QuickAddForm';
import { ADMIN_COPY } from '@/constants/admin';
import { useMenuMutation } from '@/hooks/useAdminMenu';
import { cn } from '@/lib/utils/cn';
import type { AdminCategory } from '@/types/admin';

type CategoryCardProps = {
  category: AdminCategory;
  query: string;
};

export function CategoryCard({ category, query }: CategoryCardProps) {
  const [open, setOpen] = useState(false);
  const mutate = useMenuMutation();
  const q = query.trim().toLowerCase();
  const items = q ? category.items.filter((item) => item.name.toLowerCase().includes(q)) : category.items;
  const expanded = open || Boolean(q);
  if (q && items.length === 0 && !category.name.toLowerCase().includes(q)) return null;

  return (
    <article className={cn('rounded-2xl border border-admin-line bg-admin-bg', !category.is_active && 'bg-admin-soft')}>
      <div className="flex items-center gap-3 p-4">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={expanded} className="flex min-h-11 flex-1 items-center gap-2 text-left">
          <ChevronDown className={cn('size-5 shrink-0 transition', expanded && 'rotate-180')} aria-hidden />
          <span>
            <span className="block font-display text-2xl font-black uppercase italic leading-none">{category.name}</span>
            <span className="text-xs text-admin-muted">
              {category.items.filter((item) => item.is_active).length}/{category.items.length} · {category.is_active ? ADMIN_COPY.active : ADMIN_COPY.inactive}
            </span>
          </span>
        </button>
        <Toggle size="lg" checked={category.is_active} label={`${ADMIN_COPY.active}: ${category.name}`} onChange={(next) => mutate.mutate({ action: 'update', resource: 'categories', id: category.id, values: { is_active: next } })} />
      </div>
      {expanded ? (
        <div className="space-y-5 border-t border-admin-line p-4">
          <ul className="divide-y divide-admin-line">
            {items.map((item) => (
              <EditableRow
                key={item.id}
                name={item.name}
                priceInr={item.price_inr}
                note={item.note}
                active={item.is_active}
                onSave={(values) => mutate.mutate({ action: 'update', resource: 'items', id: item.id, values })}
                onToggle={(next) => mutate.mutate({ action: 'update', resource: 'items', id: item.id, values: { is_active: next } })}
                onDelete={() => mutate.mutate({ action: 'delete', resource: 'items', id: item.id })}
              />
            ))}
          </ul>
          <QuickAddForm label={ADMIN_COPY.addItem} busy={mutate.isPending} onAdd={(name, price) => mutate.mutate({ action: 'create', resource: 'items', values: { category_id: category.id, name, price_inr: price } })} />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-eyebrow text-admin-muted">{ADMIN_COPY.addons}</h3>
            <ul className="divide-y divide-admin-line">
              {category.addons.map((addon) => (
                <EditableRow
                  key={addon.id}
                  name={addon.label}
                  priceInr={addon.price_inr}
                  note={addon.note}
                  active={addon.is_enabled}
                  onSave={({ name, ...rest }) => mutate.mutate({ action: 'update', resource: 'addons', id: addon.id, values: { ...rest, ...(name ? { label: name } : {}) } })}
                  onToggle={(next) => mutate.mutate({ action: 'update', resource: 'addons', id: addon.id, values: { is_enabled: next } })}
                  onDelete={() => mutate.mutate({ action: 'delete', resource: 'addons', id: addon.id })}
                />
              ))}
            </ul>
            <div className="mt-2">
              <QuickAddForm label={ADMIN_COPY.addAddon} busy={mutate.isPending} onAdd={(label, price) => mutate.mutate({ action: 'create', resource: 'addons', values: { category_id: category.id, label, price_inr: price } })} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.confirm(ADMIN_COPY.confirmDelete) && mutate.mutate({ action: 'delete', resource: 'categories', id: category.id })}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold uppercase tracking-button text-admin-muted hover:text-neon-deep"
          >
            <Trash2 className="size-4" aria-hidden />
            {ADMIN_COPY.delete} {category.name}
          </button>
          {mutate.isError ? <p role="alert" className="text-sm text-neon-deep">{mutate.error.message}</p> : null}
        </div>
      ) : null}
    </article>
  );
}
