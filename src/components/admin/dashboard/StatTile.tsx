import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/** Small labelled number; `accent` draws a red rule for numbers that need attention. */
export function StatTile({ label, value, hint, accent = false }: { label: string; value: ReactNode; hint?: string; accent?: boolean }) {
  return (
    <div className={cn('min-w-0 rounded-xl border bg-admin-bg p-2.5 md:p-3', accent ? 'border-neon-deep/50 bg-neon/5' : 'border-admin-line')}>
      <p className="truncate text-[0.55rem] font-bold uppercase tracking-eyebrow text-admin-muted md:text-[0.65rem]">{label}</p>
      <p className={cn('mt-0.5 truncate font-display text-xl font-black tabular-nums md:text-2xl', accent && 'text-neon-deep')}>{value}</p>
      {hint ? <p className="truncate text-[0.6rem] text-admin-muted md:text-xs">{hint}</p> : null}
    </div>
  );
}
