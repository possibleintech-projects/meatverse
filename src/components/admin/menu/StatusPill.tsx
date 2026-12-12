import { ADMIN_COPY } from '@/constants/admin';
import { cn } from '@/lib/utils/cn';

/** Live (green) / Hidden (grey) label, so visibility never depends on the switch colour alone. */
export function StatusPill({ active }: { active: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold md:text-xs', active ? 'bg-admin-green-soft text-admin-green-ink' : 'bg-admin-soft text-admin-muted')}>
      <span className={cn('size-1.5 rounded-full', active ? 'bg-admin-green' : 'bg-admin-muted')} aria-hidden />
      {active ? ADMIN_COPY.liveLabel : ADMIN_COPY.inactive}
    </span>
  );
}
