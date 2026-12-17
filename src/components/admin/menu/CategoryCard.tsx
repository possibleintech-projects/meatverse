'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronDown, ImageOff, Pencil, Trash2 } from 'lucide-react';
import { Toggle } from '@/components/admin/Toggle';
import { AddonRows } from '@/components/admin/menu/AddonRows';
import { CategoryFormModal } from '@/components/admin/menu/CategoryFormModal';
import { EditableRow } from '@/components/admin/menu/EditableRow';
import { MoveButtons } from '@/components/admin/menu/MoveButtons';
import { QuickAddForm } from '@/components/admin/menu/QuickAddForm';
import { StatusPill } from '@/components/admin/menu/StatusPill';
import { ADMIN_COPY } from '@/constants/admin';
import { useMenuAction } from '@/hooks/useAdminMenu';
import { useMenuReorder } from '@/hooks/useMenuReorder';
import { resolveMedia } from '@/lib/media/url';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { AdminCategory } from '@/types/admin';

type CategoryCardProps = {
  category: AdminCategory;
  query: string;
  index: number;
  count: number;
  onMove: (direction: -1 | 1) => void;
};

export function CategoryCard({ category, query, index, count, onMove }: CategoryCardProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const { run, isPending } = useMenuAction();
  const reorder = useMenuReorder();
  const itemIds = category.items.map((item) => item.id);
  const q = query.trim().toLowerCase();
  const items = q ? category.items.filter((item) => item.name.toLowerCase().includes(q)) : category.items;
  const expanded = open || Boolean(q);
  if (q && items.length === 0 && !category.name.toLowerCase().includes(q)) return null;

  const prices = category.items.map((item) => item.price_inr);
  const priceRange = prices.length ? (Math.min(...prices) === Math.max(...prices) ? formatPrice(prices[0]) : `${formatPrice(Math.min(...prices))} – ${formatPrice(Math.max(...prices))}`) : null;
  const liveCount = category.items.filter((item) => item.is_active).length;
  const photo = resolveMedia(category.photo || category.dish_image || category.menu_image);

  return (
    <article className={cn('overflow-hidden rounded-2xl border bg-admin-bg shadow-sm transition', category.is_active ? 'border-admin-line' : 'border-dashed border-admin-line bg-admin-soft/60', expanded && 'ring-1 ring-admin-ink/10')}>
      <div className="flex flex-wrap items-center gap-3 p-3 md:p-4">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={expanded} className="flex min-h-12 min-w-0 flex-1 basis-56 items-center gap-3 text-left">
          <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-admin-soft md:size-14">
            {photo ? <Image src={photo} alt="" fill sizes="56px" className={cn('object-cover', !category.is_active && 'grayscale')} /> : <ImageOff className="absolute inset-0 m-auto size-5 text-admin-muted" aria-hidden />}
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2">
              <span className="truncate text-base font-bold md:text-lg">{category.name}</span>
              <StatusPill active={category.is_active} />
            </span>
            <span className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-admin-muted">
              <span>{ADMIN_COPY.liveDishes(liveCount, category.items.length)}</span>
              {priceRange ? <span>· {priceRange}</span> : null}
              {category.addons.length ? <span>· {ADMIN_COPY.addonCount(category.addons.length)}</span> : null}
            </span>
          </span>
          <ChevronDown className={cn('ml-auto size-5 shrink-0 text-admin-muted transition', expanded && 'rotate-180')} aria-hidden />
        </button>
        <div className="ml-auto flex items-center gap-2">
          <MoveButtons name={category.name} index={index} count={count} disabled={Boolean(q)} onMove={onMove} />
          <button type="button" onClick={() => setEditing(true)} className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-admin-line text-admin-muted transition hover:border-admin-ink hover:text-admin-ink">
            <Pencil className="size-4" aria-hidden />
            <span className="sr-only">{`${ADMIN_COPY.editCategory}: ${category.name}`}</span>
          </button>
          <Toggle
            checked={category.is_active}
            label={`${ADMIN_COPY.active}: ${category.name}`}
            onChange={(next) => void run({ action: 'update', resource: 'categories', id: category.id, values: { is_active: next } }, category.name)}
          />
        </div>
      </div>
      {expanded ? (
        <div className="space-y-5 border-t border-admin-line bg-admin-canvas p-3 md:p-4">
          <ul className="divide-y divide-admin-line overflow-hidden rounded-xl border border-admin-line bg-admin-bg px-3">
            {items.map((item, itemIndex) => (
              <EditableRow
                key={item.id}
                values={{ name: item.name, priceInr: item.price_inr, note: item.note, badge: item.badge, photo: item.photo }}
                editTitle={ADMIN_COPY.editDish}
                isDish
                active={item.is_active}
                onSave={(values) => run({ action: 'update', resource: 'items', id: item.id, values }, item.name)}
                onToggle={(next) => void run({ action: 'update', resource: 'items', id: item.id, values: { is_active: next } }, item.name)}
                onDelete={() => void run({ action: 'delete', resource: 'items', id: item.id }, item.name)}
                reorder={<MoveButtons name={item.name} index={itemIndex} count={items.length} disabled={Boolean(q) || reorder.isPending} onMove={(direction) => reorder.move('items', itemIds, itemIndex, direction)} />}
              />
            ))}
          </ul>
          <QuickAddForm
            label={ADMIN_COPY.addItem}
            busy={isPending}
            onAdd={(name, price) => run({ action: 'create', resource: 'items', values: { category_id: category.id, name, price_inr: price } }, name)}
          />
          <div>
            <h3 className="text-sm font-semibold">{ADMIN_COPY.addons}</h3>
            <AddonRows addons={category.addons} run={run} reorderDisabled={Boolean(q)} />
            <div className="mt-2">
              <QuickAddForm
                label={ADMIN_COPY.addAddon}
                busy={isPending}
                onAdd={(label, price) => run({ action: 'create', resource: 'addons', values: { category_id: category.id, label, price_inr: price } }, label)}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => void run({ action: 'delete', resource: 'categories', id: category.id }, category.name)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-semibold text-admin-muted transition hover:bg-admin-red-soft hover:text-neon-deep md:text-sm"
          >
            <Trash2 className="size-4" aria-hidden />
            {ADMIN_COPY.delete} {category.name}
          </button>
        </div>
      ) : null}
      {editing ? <CategoryFormModal category={category} onClose={() => setEditing(false)} /> : null}
    </article>
  );
}
