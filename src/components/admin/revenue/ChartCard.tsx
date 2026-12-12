import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export function ChartCard({ title, aside, className, children }: { title: string; aside?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={cn('min-w-0 rounded-2xl border border-admin-line bg-admin-bg p-3 shadow-sm md:p-4 lg:p-5', className)}>
      <div className="mb-3 flex items-baseline justify-between gap-3 md:mb-4">
        <h3 className="text-sm font-semibold text-admin-ink md:text-base">{title}</h3>
        {aside ? <div className="text-xs text-admin-muted md:text-sm">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}
