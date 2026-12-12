import type { ReactNode } from 'react';
import { adminTitle } from '@/components/admin/menu/fields';

/** Page title, one-line description and optional actions: the same top on every admin page. */
export function PageHeader({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className={adminTitle}>{title}</h1>
        <p className="mt-1 text-xs text-admin-muted md:text-sm">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
