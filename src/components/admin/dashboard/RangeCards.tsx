import { CountBars } from '@/components/admin/dashboard/CountBars';
import { CheckCircle2, Flame, Hourglass } from 'lucide-react';
import { MetricCard } from '@/components/admin/dashboard/MetricCard';
import { ChartCard } from '@/components/admin/revenue/ChartCard';
import { ADMIN_COPY } from '@/constants/admin';
import { formatPrice } from '@/lib/menu/format-price';
import type { DashboardStats } from '@/types/admin';

const LOW_SUCCESS_PCT = 70;

export function PaymentsCard({ payments, period }: { payments: DashboardStats['payments']; period: string }) {
  const rate = payments.successRate;
  return (
    <ChartCard title={ADMIN_COPY.payments} aside={period}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[0.6rem] font-semibold text-admin-muted md:text-xs">{ADMIN_COPY.paymentSuccess}</p>
          <p className="font-display text-4xl font-black tabular-nums md:text-5xl">{rate === null ? '—' : `${rate}%`}</p>
        </div>
        {rate !== null ? (
          <div className="mb-2 h-2.5 flex-1 overflow-hidden rounded-full bg-admin-soft" role="img" aria-label={`${ADMIN_COPY.paymentSuccess} ${rate}%`}>
            <div className={rate < LOW_SUCCESS_PCT ? 'h-full rounded-full bg-neon-deep' : 'h-full rounded-full bg-admin-green'} style={{ width: `${rate}%` }} />
          </div>
        ) : null}
      </div>
      <CountBars
        rows={[
          { label: ADMIN_COPY.paymentPaid, value: payments.paid, tone: 'green' },
          { label: ADMIN_COPY.paymentPending, value: payments.pending, tone: 'amber' },
          { label: ADMIN_COPY.paymentFailed, value: payments.failed, tone: 'red' },
        ]}
      />
      <p className="mt-3 flex justify-between gap-3 border-t border-admin-line pt-2 text-xs md:text-sm">
        <span className="text-admin-muted">{ADMIN_COPY.failedValue}</span>
        <span className="font-bold tabular-nums">{formatPrice(payments.lostInr)}</span>
      </p>
    </ChartCard>
  );
}

export function KitchenCard({ kitchen, period }: { kitchen: DashboardStats['kitchen']; period: string }) {
  return (
    <ChartCard title={ADMIN_COPY.kitchenSpeed} aside={period}>
      <div className="grid gap-2">
        <MetricCard size="sm" label={ADMIN_COPY.avgWait} value={ADMIN_COPY.minutes(kitchen.avgWaitMin)} icon={Hourglass} tone="amber" />
        <MetricCard size="sm" label={ADMIN_COPY.avgPrep} value={ADMIN_COPY.minutes(kitchen.avgPrepMin)} icon={Flame} tone="red" />
        <MetricCard size="sm" label={ADMIN_COPY.avgTotal} value={ADMIN_COPY.minutes(kitchen.avgTotalMin)} icon={CheckCircle2} tone="green" />
      </div>
    </ChartCard>
  );
}

export function StatusCard({ rows, period }: { rows: DashboardStats['statusRows']; period: string }) {
  return (
    <ChartCard title={ADMIN_COPY.orderStatus} aside={period}>
      <CountBars rows={rows} />
    </ChartCard>
  );
}
