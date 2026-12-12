import { ADMIN_COPY } from '@/constants/admin';
import { formatPrice } from '@/lib/menu/format-price';
import type { RankedRow } from '@/types/admin';

/** Ranked horizontal bars: name and revenue on one line, thin bar below, quantity in the tooltip. */
export function BarList({ rows }: { rows: RankedRow[] }) {
  const max = Math.max(0, ...rows.map((row) => row.revenue));
  if (max === 0) return <p className="py-10 text-center text-sm text-admin-muted">{ADMIN_COPY.noChartData}</p>;

  return (
    <ol className="space-y-2.5 md:space-y-3">
      {rows.map((row) => (
        <li key={row.name} title={`${row.name}: ${formatPrice(row.revenue)} · ${ADMIN_COPY.soldCount(row.qty)}`}>
          <div className="flex items-baseline justify-between gap-3 text-xs md:text-sm">
            <span className="truncate font-semibold">{row.name}</span>
            <span className="shrink-0 tabular-nums">
              <span className="mr-2 text-admin-muted">{ADMIN_COPY.soldCount(row.qty)}</span>
              <span className="font-bold">{formatPrice(row.revenue)}</span>
            </span>
          </div>
          <div className="mt-1 h-2 rounded-r bg-admin-soft md:h-2.5">
            <div className="h-full rounded-r bg-admin-green" style={{ width: `${(row.revenue / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
