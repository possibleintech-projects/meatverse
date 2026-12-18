'use client';

import { useState, type FormEvent } from 'react';
import { AdminModal } from '@/components/admin/menu/AdminModal';
import { FieldMark } from '@/components/admin/menu/FieldMark';
import { adminButton, adminInput } from '@/components/admin/menu/fields';
import { ImageUploadField } from '@/components/admin/menu/ImageUploadField';
import { BusyLabel } from '@/components/admin/BusyLabel';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_BUSY } from '@/constants/admin-busy';
import { useMenuAction } from '@/hooks/useAdminMenu';
import { cn } from '@/lib/utils/cn';
import type { AdminCategory } from '@/types/admin';

const FIELDS = ['name', 'slug', 'hook', 'photo', 'menu_image', 'dish_image'] as const;
type Field = (typeof FIELDS)[number];
type FormState = Record<Field, string>;

/** Name, slug, hook and photo are required. Menu board and story poster are optional: empty hides them on the site. */
const REQUIRED: readonly Field[] = ['name', 'slug', 'hook', 'photo'];
const LABEL: Record<Field, string> = {
  name: ADMIN_COPY.name,
  slug: ADMIN_COPY.slug,
  hook: ADMIN_COPY.hook,
  photo: ADMIN_COPY.photo,
  menu_image: ADMIN_COPY.menuImage,
  dish_image: ADMIN_COPY.dishImage,
};
const IMAGES = [
  { key: 'photo', hint: ADMIN_COPY.photoHint },
  { key: 'menu_image', hint: ADMIN_COPY.menuImageHint },
  { key: 'dish_image', hint: ADMIN_COPY.dishImageHint },
] as const;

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
  // New categories: the slug follows the name until the admin types their own.
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const [showErrors, setShowErrors] = useState(false);
  const { run, isPending } = useMenuAction();
  const [uploading, setUploading] = useState(0);

  const set = (key: Field) => (value: string) =>
    setForm((current) => ({
      ...current,
      [key]: key === 'slug' ? slugify(value) : value,
      ...(key === 'name' && !slugTouched ? { slug: slugify(value) } : {}),
    }));
  const missing = REQUIRED.filter((key) => !form[key].trim());
  const errorFor = (key: Field) => (showErrors && missing.includes(key) ? ADMIN_COPY.fieldRequired(LABEL[key]) : undefined);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (missing.length > 0) return setShowErrors(true);
    const values = Object.fromEntries(FIELDS.map((key) => [key, form[key].trim()])) as FormState;

    if (!category) {
      if (await run({ action: 'create', resource: 'categories', values }, values.name)) onClose();
      return;
    }
    const original = initialState(category);
    const changes = Object.fromEntries(FIELDS.filter((key) => values[key] !== original[key]).map((key) => [key, values[key]]));
    if (Object.keys(changes).length === 0) return onClose();
    if (await run({ action: 'update', resource: 'categories', id: category.id, values: changes }, category.name)) onClose();
  };

  const text = (key: Field, autoFocus = false) => {
    const error = errorFor(key);
    return (
      <label className="text-xs font-semibold text-admin-muted">
        {LABEL[key]} <FieldMark required />
        <input
          value={form[key]}
          autoFocus={autoFocus}
          required
          aria-invalid={Boolean(error)}
          onChange={(e) => {
            if (key === 'slug') setSlugTouched(true);
            set(key)(e.target.value);
          }}
          className={cn(adminInput, 'mt-1', error && 'border-neon-deep')}
        />
        {error ? <span role="alert" className="mt-1 block text-xs font-normal text-neon-deep">{error}</span> : null}
      </label>
    );
  };

  return (
    <AdminModal title={category ? ADMIN_COPY.editCategory : ADMIN_COPY.newCategory} onClose={onClose}>
      <form onSubmit={(event) => void submit(event)} noValidate className="grid gap-3 sm:grid-cols-2">
        {text('name', true)}
        {text('slug')}
        <div className="sm:col-span-2">{text('hook')}</div>
        {IMAGES.map((image) => (
          <div key={image.key} className="sm:col-span-2">
            <ImageUploadField
              label={LABEL[image.key]}
              required={REQUIRED.includes(image.key)}
              hint={image.hint}
              invalid={errorFor(image.key)}
              value={form[image.key]}
              name={`${form.slug || 'category'}-${image.key.replace('_', '-')}`}
              onChange={set(image.key)}
              onBusyChange={(busy) => setUploading((count) => count + (busy ? 1 : -1))}
            />
          </div>
        ))}
        <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={cn(adminButton, 'border border-admin-line text-admin-muted')}>{ADMIN_COPY.cancel}</button>
          <button type="submit" disabled={isPending || uploading > 0} className={cn(adminButton, 'bg-neon-deep text-admin-bg hover:bg-neon')}>
            <BusyLabel busy={isPending} busyText={ADMIN_BUSY.save}>{ADMIN_COPY.save}</BusyLabel>
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
