import Link from 'next/link';
import { ArrowRight, CheckCircle2, Flame, Hourglass, Timer } from 'lucide-react';
import { DashSection } from '@/components/admin/dashboard/DashSection';
import { MetricCard } from '@/components/admin/dashboard/MetricCard';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_ROUTES } from '@/constants/routes';
import type { DashboardStats } from '@/types/admin';

const SLOW_WAIT_MIN = 10;

/** Always-today kitchen snapshot, independent of the selected range. */
export function LiveStrip({ live }: { live: DashboardStats['live'] }) {
  const slow = (live.longestWaitMin ?? 0) >= SLOW_WAIT_MIN;
  return (
    <DashSection
      title={ADMIN_COPY.sections.live.title}
      description={ADMIN_COPY.sections.live.description}
      action={
        <Link href={ADMIN_ROUTES.orders} className="inline-flex items-center gap-1 text-xs font-semibold text-neon-deep md:text-sm">
          {ADMIN_COPY.openLive} <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      }
    >
      <div className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
        <MetricCard label={ADMIN_COPY.inQueue} value={live.queue} hint={ADMIN_COPY.hints.queue} icon={Hourglass} tone="amber" />
        <MetricCard label={ADMIN_COPY.inKitchen} value={live.preparing} hint={ADMIN_COPY.hints.preparing} icon={Flame} tone="red" />
        <MetricCard label={ADMIN_COPY.readyToday} value={live.readyToday} hint={ADMIN_COPY.hints.ready} icon={CheckCircle2} tone="green" />
        <MetricCard label={ADMIN_COPY.longestWait} value={ADMIN_COPY.minutes(live.longestWaitMin)} hint={ADMIN_COPY.hints.wait} icon={Timer} tone={slow ? 'red' : 'ink'} />
      </div>
    </DashSection>
  );
}
