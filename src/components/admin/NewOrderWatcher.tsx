'use client';

import { useMemo } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { ADMIN_COPY } from '@/constants/admin';
import { ORDER_STATUS } from '@/constants/orders';
import { useLiveOrders } from '@/hooks/useRangeOrders';
import { useNewOrderAlert, useOrderSound } from '@/hooks/useNewOrderAlert';
import { cn } from '@/lib/utils/cn';

/**
 * Top-bar sound switch, and the one place that watches for new paid orders. It lives in the admin shell,
 * so the chime sounds on every admin page and while the tab is in the background (the live query keeps polling).
 */
export function NewOrderWatcher() {
  const { data } = useLiveOrders();
  const paidIds = useMemo(() => data?.filter((order) => order.status === ORDER_STATUS.paid).map((order) => order.id), [data]);
  useNewOrderAlert(paidIds);
  const { soundOn, toggle } = useOrderSound();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={soundOn}
      title={soundOn ? ADMIN_COPY.soundMute : ADMIN_COPY.soundOff}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition md:h-10 md:text-sm',
        soundOn ? 'border-neon-deep text-neon-deep' : 'animate-pulse border-admin-line text-admin-muted motion-reduce:animate-none',
      )}
    >
      {soundOn ? <Bell className="size-4" aria-hidden /> : <BellOff className="size-4" aria-hidden />}
      <span className="hidden sm:inline">{soundOn ? ADMIN_COPY.soundOn : ADMIN_COPY.soundOff}</span>
    </button>
  );
}
