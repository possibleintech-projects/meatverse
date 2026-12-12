'use client';

import { useSyncExternalStore } from 'react';
import { formatIstTime } from '@/lib/time/ist';

const TICK_MS = 15_000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, TICK_MS);
  return () => window.clearInterval(timer);
}

/** Current IST time, rounded to the minute. Renders nothing on the server so there is no hydration mismatch. */
export function LiveClock({ className }: { className?: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () => formatIstTime(new Date(Math.floor(Date.now() / 60_000) * 60_000).toISOString()),
    () => '',
  );
  return <span className={className}>{time}</span>;
}
