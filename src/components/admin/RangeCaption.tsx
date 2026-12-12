import { CalendarDays } from 'lucide-react';
import { ADMIN_COPY } from '@/constants/admin';
import { describeRange, shortRange } from '@/lib/time/range-label';

type Range = { from: string; to: string };

/** States exactly which day / week / month / year the numbers cover, and what they are compared with. */
export function RangeCaption({ range, previous }: { range: Range; previous: Range }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs md:text-sm">
      <CalendarDays className="size-4 shrink-0 text-neon-deep" aria-hidden />
      <span className="font-bold">{describeRange(range)}</span>
      <span className="text-admin-muted">· {ADMIN_COPY.comparedWith} {shortRange(previous)}</span>
    </p>
  );
}
