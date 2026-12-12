'use client';

import { EditableRow } from '@/components/admin/menu/EditableRow';
import { ADMIN_COPY } from '@/constants/admin';
import { MoveButtons } from '@/components/admin/menu/MoveButtons';
import { useMenuReorder } from '@/hooks/useMenuReorder';
import type { useMenuAction } from '@/hooks/useAdminMenu';
import type { AddonRow } from '@/types/db';

type AddonRowsProps = {
  addons: AddonRow[];
  run: ReturnType<typeof useMenuAction>['run'];
  reorderDisabled?: boolean;
};

/** Category add-ons and global modifiers share one editor. */
export function AddonRows({ addons, run, reorderDisabled = false }: AddonRowsProps) {
  const { move, isPending } = useMenuReorder();
  const ids = addons.map((addon) => addon.id);
  return (
    <ul className="divide-y divide-admin-line">
      {addons.map((addon, index) => (
        <EditableRow
          key={addon.id}
          values={{ name: addon.label, priceInr: addon.price_inr, note: addon.note }}
          editTitle={ADMIN_COPY.editOption}
          active={addon.is_enabled}
          onSave={({ name, ...rest }) => run({ action: 'update', resource: 'addons', id: addon.id, values: { ...rest, ...(name ? { label: name } : {}) } }, addon.label)}
          onToggle={(next) => void run({ action: 'update', resource: 'addons', id: addon.id, values: { is_enabled: next } }, addon.label)}
          onDelete={() => void run({ action: 'delete', resource: 'addons', id: addon.id }, addon.label)}
          reorder={<MoveButtons name={addon.label} index={index} count={addons.length} disabled={reorderDisabled || isPending} onMove={(direction) => move('addons', ids, index, direction)} />}
        />
      ))}
    </ul>
  );
}
