'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, BellOff, Volume1, Volume2, VolumeX } from 'lucide-react';
import { ADMIN_COPY, NEW_ORDER_ALERT } from '@/constants/admin';
import { ORDER_STATUS } from '@/constants/orders';
import { useLiveOrders } from '@/hooks/useRangeOrders';
import { useNewOrderAlert, useOrderSound, useOrderVolume } from '@/hooks/useNewOrderAlert';
import { cn } from '@/lib/utils/cn';

const pill = 'inline-flex h-9 items-center gap-1.5 rounded-full border text-xs font-semibold transition md:h-10 md:text-sm';

/**
 * Top-bar sound switch and volume, and the one place that watches for new paid orders. It lives in the admin shell,
 * so the beep sounds on every admin page and while the tab is in the background (the live query keeps polling).
 */
export function NewOrderWatcher() {
  const { data } = useLiveOrders();
  const paidIds = useMemo(() => data?.filter((order) => order.status === ORDER_STATUS.paid).map((order) => order.id), [data]);
  useNewOrderAlert(paidIds);
  const { soundOn, toggle } = useOrderSound();

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={soundOn}
        title={soundOn ? ADMIN_COPY.soundMute : ADMIN_COPY.soundOff}
        className={cn(pill, 'px-3', soundOn ? 'border-neon-deep text-neon-deep' : 'animate-pulse border-admin-line text-admin-muted motion-reduce:animate-none')}
      >
        {soundOn ? <Bell className="size-4" aria-hidden /> : <BellOff className="size-4" aria-hidden />}
        <span className="hidden sm:inline">{soundOn ? ADMIN_COPY.soundOn : ADMIN_COPY.soundOff}</span>
      </button>
      <VolumeControl />
    </div>
  );
}

/** Volume button: opens a small panel with a slider (10–200%) and a Test beep. Closes on a tap outside or Escape. */
function VolumeControl() {
  const { volume, setVolume, test } = useOrderVolume();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const percent = Math.round(volume * 100);
  const Icon = volume <= NEW_ORDER_ALERT.minVolume ? VolumeX : volume < 1 ? Volume1 : Volume2;

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={`${ADMIN_COPY.volume}: ${ADMIN_COPY.volumeLabel(percent)}`}
        title={ADMIN_COPY.volume}
        className={cn(pill, 'px-2.5 text-admin-ink hover:border-admin-ink', open ? 'border-admin-ink' : 'border-admin-line')}
      >
        <Icon className="size-4" aria-hidden />
        <span className="tabular-nums">{ADMIN_COPY.volumeLabel(percent)}</span>
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-admin-line bg-admin-bg p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <label htmlFor="alert-volume" className="text-sm font-semibold">
              {ADMIN_COPY.volume}
            </label>
            <span className="font-display text-lg font-bold tabular-nums">{ADMIN_COPY.volumeLabel(percent)}</span>
          </div>
          <input
            id="alert-volume"
            type="range"
            min={NEW_ORDER_ALERT.minVolume}
            max={NEW_ORDER_ALERT.maxVolume}
            step={NEW_ORDER_ALERT.volumeStep}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            // Let go of the slider: hear the new level straight away.
            onPointerUp={test}
            onKeyUp={test}
            className="mt-3 h-11 w-full cursor-pointer touch-manipulation accent-neon-deep"
          />
          <div className="flex justify-between text-[0.7rem] text-admin-muted tabular-nums">
            <span>{ADMIN_COPY.volumeLabel(Math.round(NEW_ORDER_ALERT.minVolume * 100))}</span>
            <span>{ADMIN_COPY.volumeLabel(100)}</span>
            <span>{ADMIN_COPY.volumeLabel(Math.round(NEW_ORDER_ALERT.maxVolume * 100))}</span>
          </div>
          <p className={cn('mt-2 text-xs', volume > 1 ? 'text-neon-deep' : 'invisible')}>{ADMIN_COPY.volumeBoost}</p>
          <button
            type="button"
            onClick={test}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-admin-ink text-sm font-semibold text-admin-bg transition hover:opacity-90"
          >
            <Volume2 className="size-4" aria-hidden />
            {ADMIN_COPY.volumeTest}
          </button>
        </div>
      ) : null}
    </div>
  );
}
