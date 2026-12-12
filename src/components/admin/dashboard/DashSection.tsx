import type { ReactNode } from 'react';

/** Section heading with a one-line description, like "Enrollment — Active, inactive and company students". */
export function DashSection({ title, description, action, children }: { title: string; description: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-admin-ink md:text-xl">{title}</h2>
          <p className="text-xs text-admin-muted md:text-sm">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
