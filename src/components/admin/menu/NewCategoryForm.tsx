'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { CategoryFormModal } from '@/components/admin/menu/CategoryFormModal';
import { adminButton } from '@/components/admin/menu/fields';
import { ADMIN_COPY } from '@/constants/admin';
import { cn } from '@/lib/utils/cn';

export function NewCategoryForm() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(adminButton, 'border border-admin-ink text-admin-ink')}>
        <Plus className="size-4" aria-hidden />
        {ADMIN_COPY.addCategory}
      </button>
      {open ? <CategoryFormModal onClose={() => setOpen(false)} /> : null}
    </>
  );
}
