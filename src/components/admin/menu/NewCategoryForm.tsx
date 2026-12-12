'use client';

import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { adminButton, adminInput } from '@/components/admin/menu/fields';
import { ADMIN_COPY } from '@/constants/admin';
import { MENU_FILTERS } from '@/constants/copy';
import { useMenuMutation } from '@/hooks/useAdminMenu';
import { cn } from '@/lib/utils/cn';

const FILTERS = MENU_FILTERS.filter((filter) => filter.id !== 'all');
const EMPTY = { name: '', slug: '', hook: '', filter: FILTERS[0]?.id ?? 'wings', photo: '', menu_image: '', dish_image: '' };

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function NewCategoryForm() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const mutate = useMenuMutation();
  const set = (key: keyof typeof EMPTY) => (value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const slug = form.slug || slugify(form.name);
    if (!form.name.trim() || !slug) return;
    mutate.mutate({ action: 'create', resource: 'categories', values: { ...form, slug } }, { onSuccess: () => { setForm(EMPTY); setOpen(false); } });
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={cn(adminButton, 'border border-admin-ink text-admin-ink')}>
        <Plus className="size-4" aria-hidden />
        {ADMIN_COPY.addCategory}
      </button>
    );
  }

  const text = (key: keyof typeof EMPTY, label: string) => (
    <label className="text-xs font-bold uppercase tracking-button text-admin-muted">
      {label}
      <input value={form[key]} onChange={(e) => set(key)(e.target.value)} placeholder={key === 'slug' ? slugify(form.name) : undefined} className={cn(adminInput, 'mt-1')} />
    </label>
  );

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-admin-line p-4 sm:grid-cols-2">
      {text('name', ADMIN_COPY.name)}
      {text('slug', ADMIN_COPY.slug)}
      {text('hook', ADMIN_COPY.hook)}
      <label className="text-xs font-bold uppercase tracking-button text-admin-muted">
        {ADMIN_COPY.filter}
        <select value={form.filter} onChange={(e) => set('filter')(e.target.value)} className={cn(adminInput, 'mt-1')}>
          {FILTERS.map((filter) => (
            <option key={filter.id} value={filter.id}>{filter.label}</option>
          ))}
        </select>
      </label>
      {text('photo', ADMIN_COPY.photo)}
      {text('menu_image', ADMIN_COPY.menuImage)}
      {text('dish_image', ADMIN_COPY.dishImage)}
      <div className="flex items-end gap-2 sm:col-span-2">
        <button type="submit" disabled={mutate.isPending} className={cn(adminButton, 'bg-neon-deep text-admin-bg')}>{ADMIN_COPY.save}</button>
        <button type="button" onClick={() => setOpen(false)} className={cn(adminButton, 'text-admin-muted')}>{ADMIN_COPY.cancel}</button>
      </div>
      {mutate.isError ? <p role="alert" className="text-sm text-neon-deep sm:col-span-2">{mutate.error.message}</p> : null}
    </form>
  );
}
