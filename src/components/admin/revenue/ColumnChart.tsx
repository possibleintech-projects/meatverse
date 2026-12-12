import { ADMIN_COPY } from '@/constants/admin';
import { TONE, type Tone } from '@/lib/admin/tones';
import { cn } from '@/lib/utils/cn';
import type { ChartPoint } from '@/types/admin';

type ColumnChartProps = {
  points: ChartPoint[];
  format: (value: number) => string;
  /** Show order counts in the tooltip (off when the value already is a count). */
  showOrders?: boolean;
  label: string;
  /** Single-series colour: green for money, red for counts. */
  tone?: Tone;
};

const MAX_X_LABELS = 8;
const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

function niceMax(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const n = value / power;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * power;
}

/** Single-series column chart: hairline grid, ≤24px columns with 4px rounded caps, peak labelled, hover/focus tooltip. */
export function ColumnChart({ points, format, showOrders = true, label, tone = 'red' }: ColumnChartProps) {
  const peak = Math.max(0, ...points.map((point) => point.value));
  if (peak === 0) return <p className="py-10 text-center text-sm text-admin-muted">{ADMIN_COPY.noChartData}</p>;

  const max = niceMax(peak);
  const peakIndex = points.findIndex((point) => point.value === peak);
  const stride = Math.ceil(points.length / MAX_X_LABELS);
  const tick = (value: number) => (max >= 10_000 ? compact.format(value) : format(value));

  return (
    <figure aria-label={label}>
      <div className="relative h-40 md:h-52 lg:h-60">
        {[1, 0.5, 0].map((ratio) => (
          <div key={ratio} className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: `${ratio * 100}%`, transform: 'translateY(50%)' }}>
            <span className="w-10 shrink-0 text-right text-[0.6rem] tabular-nums text-admin-muted md:w-12 md:text-xs">{tick(max * ratio)}</span>
            <span className="h-px flex-1 bg-admin-line" />
          </div>
        ))}
        <div className="absolute inset-y-0 left-12 right-0 flex items-end gap-0.5 md:left-14">
          {points.map((point, i) => {
            const height = `${(point.value / max) * 100}%`;
            const tip = `${point.detail}: ${format(point.value)}${showOrders ? ` · ${ADMIN_COPY.ordersCount(point.orders)}` : ''}`;
            return (
              <div key={point.key} tabIndex={0} aria-label={tip} className="group relative flex h-full min-w-0 flex-1 items-end justify-center outline-none">
                <div className={cn('w-full max-w-6 rounded-t transition-opacity group-hover:opacity-80 group-focus-visible:opacity-80', TONE[tone].fill)} style={{ height }} />
                {i === peakIndex ? (
                  <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1 whitespace-nowrap text-[0.6rem] font-bold tabular-nums text-admin-ink group-hover:invisible md:text-xs" style={{ bottom: height }}>
                    {format(point.value)}
                  </span>
                ) : null}
                <span className="pointer-events-none absolute left-1/2 z-10 hidden -translate-x-1/2 -translate-y-2 whitespace-nowrap rounded-lg bg-admin-ink px-2 py-1 text-[0.65rem] font-semibold text-admin-bg shadow-lg group-hover:block group-focus-visible:block md:text-xs" style={{ bottom: height }}>
                  {tip}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="ml-12 mt-1.5 flex gap-0.5 md:ml-14">
        {points.map((point, i) => (
          <span key={point.key} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center text-[0.55rem] text-admin-muted md:text-[0.7rem]">
            {i % stride === 0 ? point.label : ''}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {points.map((point) => (
            <tr key={point.key}><th scope="row">{point.detail}</th><td>{format(point.value)}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
