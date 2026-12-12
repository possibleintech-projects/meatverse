import { TONE } from '@/lib/admin/tones';
import { cn } from '@/lib/utils/cn';
import type { CountRow } from '@/types/admin';

/** Count bars (status rows carry their own tone, always labelled): label + number on one line, thin bar below (share of the largest row). */
export function CountBars({ rows, format = String }: { rows: CountRow[]; format?: (value: number) => string }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return (
    <ol className="space-y-2.5">
      {rows.map((row) => (
        <li key={row.label} title={`${row.label}: ${format(row.value)}${total ? ` (${Math.round((row.value / total) * 100)}%)` : ''}`}>
          <div className="flex items-baseline justify-between gap-3 text-xs md:text-sm">
            <span className="truncate font-semibold">{row.label}</span>
            <span className="shrink-0 font-bold tabular-nums">{format(row.value)}</span>
          </div>
          <div className="mt-1 h-2 rounded-r bg-admin-soft md:h-2.5">
            <div className={cn('h-full rounded-r', TONE[row.tone ?? 'red'].fill)} style={{ width: `${(row.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
