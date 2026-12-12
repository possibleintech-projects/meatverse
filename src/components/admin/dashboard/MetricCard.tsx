import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { TONE, type Tone } from '@/lib/admin/tones';
import { cn } from '@/lib/utils/cn';

type MetricCardProps = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: LucideIcon;
  tone?: Tone;
  size?: 'md' | 'sm';
};

/** Coloured top band, label, big number, hint line, tinted icon badge top-right. */
export function MetricCard({ label, value, hint, icon: Icon, tone = 'ink', size = 'md' }: MetricCardProps) {
  const colors = TONE[tone];
  return (
    <div className="relative min-w-0 overflow-hidden rounded-2xl border border-admin-line bg-admin-bg shadow-sm">
      <span className={cn('absolute inset-x-0 top-0 h-1', colors.band)} aria-hidden />
      <div className={cn('flex items-start justify-between gap-2', size === 'md' ? 'p-3 pt-4 md:p-5 md:pt-6' : 'p-3 pt-4')}>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-admin-muted md:text-sm">{label}</p>
          <p className={cn('mt-1 truncate font-display font-black tabular-nums text-admin-ink', size === 'md' ? 'text-2xl md:text-4xl' : 'text-xl md:text-2xl')}>{value}</p>
          {hint ? <div className="mt-1 truncate text-[0.65rem] text-admin-muted md:text-xs">{hint}</div> : null}
        </div>
        <span className={cn('inline-flex shrink-0 items-center justify-center rounded-full', colors.soft, colors.text, size === 'md' ? 'size-9 md:size-12' : 'size-8 md:size-9')}>
          <Icon className={size === 'md' ? 'size-4 md:size-5' : 'size-4'} aria-hidden />
        </span>
      </div>
    </div>
  );
}
