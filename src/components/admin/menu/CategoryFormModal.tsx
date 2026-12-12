'use client';

import { useState, type FormEvent } from 'react';
import { AdminModal } from '@/components/admin/menu/AdminModal';
import { adminButton, adminInput } from '@/components/admin/menu/fields';
import { ImageUploadField } from '@/components/admin/menu/ImageUploadField';
import { ADMIN_COPY } from '@/constants/admin';
import { useMenuAction } from '@/hooks/useAdminMenu';
import { cn } from '@/lib/utils/cn';
import type { AdminCategory } from '@/types/admin';

const FIELDS = ['name', 'slug', 'hook', 'photo', 'menu_image', 'dish_image'] as const;
const IMAGES = [
  { key: 'photo', label: ADMIN_COPY.photo },
  { key: 'menu_image', label: ADMIN_COPY.menuImage },
  { key: 'dish_image', label: ADMIN_COPY.dishImage },
] as const;
type Field = (typeof FIELDS)[number];
type FormState = Record<Field, string>;

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function initialState(category?: AdminCategory): FormState {
  return {
    name: category?.name ?? '',
    slug: category?.slug ?? '',
    hook: category?.hook ?? '',
    photo: category?.photo ?? '',
    menu_image: category?.menu_image ?? '',
    dish_image: category?.dish_image ?? '',
  };
}

type CategoryFormModalProps = {
  /** Omit to create a new category. */
  category?: AdminCategory;
  onClose: () => void;
};

/** Add or edit a category. Edits send only the fields that changed. */
export function CategoryFormModal({ category, onClose }: CategoryFormModalProps) {
  const [form, setForm] = useState<FormState>(() => initialState(category));
  const { run, isPending } = useMenuAction();
  const [uploading, setUploading] = useState(0);
  const set = (key: Field) => (value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const name = form.name.trim();
    const slug = slugify(form.slug || form.name);
    if (!name || !slug) return;
    const values: FormState = { ...form, name, slug };

    if (!category) {
      if (await run({ action: 'create', resource: 'categories', values }, name)) onClose();
      return;
    }
    const original = initialState(category);
    const changes = Object.fromEntries(FIELDS.filter((key) => values[key].trim() !== original[key]).map((key) => [key, values[key].trim()]));
    if (Object.keys(changes).length === 0) return onClose();
    if (await run({ action: 'update', resource: 'categories', id: category.id, values: changes }, category.name)) onClose();
  };

  const text = (key: Field, label: string, autoFocus = false) => (
    <label className="text-xs font-bold uppercase tracking-button text-admin-muted">
      {label}
      <input value={form[key]} autoFocus={autoFocus} onChange={(e) => set(key)(e.target.value)} placeholder={key === 'slug' ? slugify(form.name) : undefined} className={cn(adminInput, 'mt-1')} />
    </label>
  );

  return (
    <AdminModal title={category ? ADMIN_COPY.editCategory : ADMIN_COPY.newCategory} onClose={onClose}>
      <form onSubmit={(event) => void submit(event)} className="grid gap-3 sm:grid-cols-2">
        {text('name', ADMIN_COPY.name, true)}
        {text('slug', ADMIN_COPY.slug)}
        <div className="sm:col-span-2">{text('hook', ADMIN_COPY.hook)}</div>
        {IMAGES.map((image) => (
          <div key={image.key} className="sm:col-span-2">
            <ImageUploadField
              label={image.label}
              value={form[image.key]}
              name={`${slugify(form.slug || form.name) || 'category'}-${image.key.replace('_', '-')}`}
              onChange={set(image.key)}
              onBusyChange={(busy) => setUploading((count) => count + (busy ? 1 : -1))}
            />
          </div>
        ))}
        <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={cn(adminButton, 'border border-admin-line text-admin-muted')}>{ADMIN_COPY.cancel}</button>
          <button type="submit" disabled={isPending || uploading > 0 || !form.name.trim()} className={cn(adminButton, 'bg-neon-deep text-admin-bg hover:bg-neon')}>{ADMIN_COPY.save}</button>
        </div>
      </form>
    </AdminModal>
  );
}
