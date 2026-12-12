'use client';

import { useState, type ReactNode } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Toggle } from '@/components/admin/Toggle';
import { ItemFormModal, type RowChanges, type RowValues } from '@/components/admin/menu/ItemFormModal';
import { StatusPill } from '@/components/admin/menu/StatusPill';
import { ADMIN_COPY } from '@/constants/admin';
import { BADGE_LABEL } from '@/constants/copy';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';

export type { RowChanges };

type EditableRowProps = {
  values: RowValues;
  editTitle: string;
  withBadge?: boolean;
  active: boolean;
  onSave: (changes: RowChanges) => Promise<boolean>;
  onToggle: (next: boolean) => void;
  onDelete: () => void;
  /** Optional up / down arrows. */
  reorder?: ReactNode;
};

const iconButton = 'inline-flex size-9 items-center justify-center rounded-full text-admin-muted transition';

/** A dish, add-on or modifier: details, visibility switch, order arrows, edit and delete. */
export function EditableRow({ values, editTitle, withBadge = false, active, onSave, onToggle, onDelete, reorder }: EditableRowProps) {
  const [editing, setEditing] = useState(false);

  return (
    <li className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5', !active && 'opacity-70')}>
      <div className="min-w-0 flex-1 basis-48">
        {values.badge ? <p className="text-[0.65rem] font-bold uppercase tracking-eyebrow text-neon-deep">{BADGE_LABEL[values.badge]}</p> : null}
        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold leading-snug md:text-base">
          {values.name}
          <span className="rounded-md bg-admin-soft px-1.5 py-0.5 text-xs font-bold tabular-nums md:text-sm">{formatPrice(values.priceInr)}</span>
        </p>
        {values.note ? <p className="text-xs text-admin-muted">{values.note}</p> : null}
      </div>
      <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
        {reorder ? <span className="mr-auto sm:mr-1">{reorder}</span> : null}
        <span className="hidden sm:inline-flex"><StatusPill active={active} /></span>
        <Toggle checked={active} onChange={onToggle} label={`${ADMIN_COPY.active}: ${values.name}`} />
        <button type="button" onClick={() => setEditing(true)} className={cn(iconButton, 'hover:bg-admin-soft hover:text-admin-ink')}>
          <Pencil className="size-4" aria-hidden />
          <span className="sr-only">{`${ADMIN_COPY.edit}: ${values.name}`}</span>
        </button>
        <button type="button" onClick={onDelete} className={cn(iconButton, 'hover:bg-neon/10 hover:text-neon-deep')}>
          <Trash2 className="size-4" aria-hidden />
          <span className="sr-only">{`${ADMIN_COPY.delete}: ${values.name}`}</span>
        </button>
      </div>
      {editing ? <ItemFormModal title={editTitle} values={values} withBadge={withBadge} onSave={onSave} onClose={() => setEditing(false)} /> : null}
    </li>
  );
}
