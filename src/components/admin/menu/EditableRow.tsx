'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Toggle } from '@/components/admin/Toggle';
import { adminInput, toPrice } from '@/components/admin/menu/fields';
import { ADMIN_COPY } from '@/constants/admin';
import { cn } from '@/lib/utils/cn';

type EditableRowProps = {
  name: string;
  priceInr: number;
  note: string;
  active: boolean;
  onSave: (values: { name?: string; price_inr?: number; note?: string }) => void;
  onToggle: (next: boolean) => void;
  onDelete: () => void;
};

/** Inline editor for a dish, add-on or modifier. Saves a field when it loses focus. */
export function EditableRow({ name, priceInr, note, active, onSave, onToggle, onDelete }: EditableRowProps) {
  const [draft, setDraft] = useState({ name, price: String(priceInr), note });

  const commit = () => {
    const price = toPrice(draft.price);
    const changes: { name?: string; price_inr?: number; note?: string } = {};
    if (draft.name.trim() && draft.name.trim() !== name) changes.name = draft.name.trim();
    if (price !== null && price !== priceInr) changes.price_inr = price;
    if (draft.note.trim() !== note) changes.note = draft.note.trim();
    if (Object.keys(changes).length > 0) onSave(changes);
  };

  return (
    <li className={cn('grid grid-cols-[1fr_6rem] gap-2 py-3 sm:grid-cols-[1fr_6rem_1fr_auto] sm:items-center', !active && 'opacity-60')}>
      <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} onBlur={commit} aria-label={ADMIN_COPY.name} className={adminInput} />
      <input value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} onBlur={commit} inputMode="numeric" aria-label={ADMIN_COPY.price} className={adminInput} />
      <input value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} onBlur={commit} placeholder={ADMIN_COPY.note} aria-label={ADMIN_COPY.note} className={cn(adminInput, 'col-span-2 sm:col-span-1')} />
      <div className="col-span-2 flex items-center justify-end gap-3 sm:col-span-1">
        <span className="text-xs font-bold uppercase tracking-button text-admin-muted">{active ? ADMIN_COPY.active : ADMIN_COPY.inactive}</span>
        <Toggle checked={active} onChange={onToggle} label={`${ADMIN_COPY.active}: ${name}`} />
        <button
          type="button"
          onClick={() => window.confirm(ADMIN_COPY.confirmDelete) && onDelete()}
          className="inline-flex size-11 items-center justify-center rounded-full text-admin-muted transition hover:bg-neon/10 hover:text-neon-deep"
        >
          <Trash2 className="size-4" aria-hidden />
          <span className="sr-only">{ADMIN_COPY.delete}</span>
        </button>
      </div>
    </li>
  );
}
