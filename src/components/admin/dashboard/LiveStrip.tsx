import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { StatTile } from '@/components/admin/dashboard/StatTile';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_ROUTES } from '@/constants/routes';
import type { DashboardStats } from '@/types/admin';

const SLOW_WAIT_MIN = 10;

/** Always-today kitchen snapshot, independent of the selected range. */
export function LiveStrip({ live }: { live: DashboardStats['live'] }) {
  return (
    <section aria-label={ADMIN_COPY.rightNow} className="rounded-2xl bg-admin-soft p-2.5 md:p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-eyebrow text-admin-muted md:text-sm">
          <span className="size-2 animate-pulse rounded-full bg-neon-deep" aria-hidden />
          {ADMIN_COPY.rightNow}
        </h2>
        <Link href={ADMIN_ROUTES.orders} className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-button text-neon-deep">
          {ADMIN_COPY.openLive} <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <StatTile label={ADMIN_COPY.inQueue} value={live.queue} accent={live.queue > 0} />
        <StatTile label={ADMIN_COPY.inKitchen} value={live.preparing} />
        <StatTile label={ADMIN_COPY.readyToday} value={live.readyToday} />
        <StatTile label={ADMIN_COPY.longestWait} value={ADMIN_COPY.minutes(live.longestWaitMin)} accent={(live.longestWaitMin ?? 0) >= SLOW_WAIT_MIN} />
      </div>
    </section>
  );
}
