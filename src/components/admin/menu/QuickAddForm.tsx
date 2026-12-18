'use client';

import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { BusyLabel } from '@/components/admin/BusyLabel';
import { adminButton, adminInput, toPrice } from '@/components/admin/menu/fields';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_BUSY } from '@/constants/admin-busy';
import { cn } from '@/lib/utils/cn';

type QuickAddFormProps = {
  label: string;
  busy: boolean;
  onAdd: (name: string, price: number) => Promise<boolean>;
};

/** Name + price row for adding a dish, add-on or modifier. */
export function QuickAddForm({ label, busy, onAdd }: QuickAddFormProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const value = toPrice(price || '0');
    if (!name.trim() || value === null) return;
    if (!(await onAdd(name.trim(), value))) return;
    setName('');
    setPrice('');
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-wrap gap-2">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder={ADMIN_COPY.name} aria-label={ADMIN_COPY.name} className={cn(adminInput, 'min-w-40 flex-1')} />
      <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" placeholder={ADMIN_COPY.price} aria-label={ADMIN_COPY.price} className={cn(adminInput, 'w-28')} />
      <button type="submit" disabled={busy || !name.trim()} className={cn(adminButton, 'bg-admin-ink text-admin-bg')}>
        <BusyLabel busy={busy} busyText={ADMIN_BUSY.add}>
          <Plus className="size-4" aria-hidden />
          {label}
        </BusyLabel>
      </button>
    </form>
  );
}
