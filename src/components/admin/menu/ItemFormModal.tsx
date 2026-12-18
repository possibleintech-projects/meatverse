'use client';

import { useState, type FormEvent } from 'react';
import { AdminModal } from '@/components/admin/menu/AdminModal';
import { BusyLabel } from '@/components/admin/BusyLabel';
import { ImageUploadField } from '@/components/admin/menu/ImageUploadField';
import { adminButton, adminInput, toPrice } from '@/components/admin/menu/fields';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_BUSY } from '@/constants/admin-busy';
import { BADGE_LABEL } from '@/constants/copy';
import { cn } from '@/lib/utils/cn';
import type { MenuBadge } from '@/types/menu';

export type RowValues = { name: string; priceInr: number; note: string; badge?: MenuBadge | null; photo?: string };
export type RowChanges = { name?: string; price_inr?: number; note?: string; badge?: MenuBadge | null; photo?: string };

type ItemFormModalProps = {
  title: string;
  values: RowValues;
  /** Dishes have a photo and a badge (Bestseller, Best value…); add-ons and modifiers do not. */
  isDish: boolean;
  onSave: (changes: RowChanges) => Promise<boolean>;
  onClose: () => void;
};

const BADGES = Object.entries(BADGE_LABEL) as [MenuBadge, string][];
const labelClass = 'text-xs font-semibold text-admin-muted';

export function ItemFormModal({ title, values, isDish, onSave, onClose }: ItemFormModalProps) {
  const [name, setName] = useState(values.name);
  const [price, setPrice] = useState(String(values.priceInr));
  const [note, setNote] = useState(values.note);
  const [badge, setBadge] = useState<MenuBadge | ''>(values.badge ?? '');
  const [photo, setPhoto] = useState(values.photo ?? '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const parsedPrice = toPrice(price);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || parsedPrice === null || uploading || saving) return;
    const changes: RowChanges = {};
    if (name.trim() !== values.name) changes.name = name.trim();
    if (parsedPrice !== values.priceInr) changes.price_inr = parsedPrice;
    if (note.trim() !== values.note) changes.note = note.trim();
    if (isDish && (badge || null) !== (values.badge ?? null)) changes.badge = badge || null;
    if (isDish && photo !== (values.photo ?? '')) changes.photo = photo;
    if (Object.keys(changes).length === 0) return onClose();
    setSaving(true);
    const saved = await onSave(changes);
    setSaving(false);
    if (saved) onClose();
  };

  return (
    <AdminModal title={title} onClose={onClose}>
      <form onSubmit={(event) => void submit(event)} className="grid gap-3 sm:grid-cols-[1fr_8rem]">
        <label className={labelClass}>
          {ADMIN_COPY.name}
          <input value={name} autoFocus onChange={(e) => setName(e.target.value)} className={cn(adminInput, 'mt-1')} />
        </label>
        <label className={labelClass}>
          {ADMIN_COPY.price}
          <input value={price} inputMode="numeric" onChange={(e) => setPrice(e.target.value)} aria-invalid={parsedPrice === null} className={cn(adminInput, 'mt-1', parsedPrice === null && 'border-neon')} />
        </label>
        <label className={cn(labelClass, 'sm:col-span-2')}>
          {ADMIN_COPY.note}
          <input value={note} onChange={(e) => setNote(e.target.value)} className={cn(adminInput, 'mt-1')} />
        </label>
        {isDish ? (
          <label className={cn(labelClass, 'sm:col-span-2')}>
            {ADMIN_COPY.badge}
            <select value={badge} onChange={(e) => setBadge(e.target.value as MenuBadge | '')} className={cn(adminInput, 'mt-1')}>
              <option value="">{ADMIN_COPY.noBadge}</option>
              {BADGES.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </label>
        ) : null}
        {isDish ? (
          <div className="sm:col-span-2">
            <ImageUploadField label={ADMIN_COPY.photo} hint={ADMIN_COPY.dishPhotoHint} value={photo} name={values.name} onChange={setPhoto} onBusyChange={setUploading} />
          </div>
        ) : null}
        <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={cn(adminButton, 'border border-admin-line text-admin-muted')}>{ADMIN_COPY.cancel}</button>
          <button type="submit" disabled={!name.trim() || parsedPrice === null || uploading || saving} className={cn(adminButton, 'bg-neon-deep text-admin-bg hover:bg-neon')}>
            <BusyLabel busy={saving} busyText={ADMIN_BUSY.save}>{ADMIN_COPY.save}</BusyLabel>
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
