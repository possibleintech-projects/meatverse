'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { NEW_ORDER_ALERT } from '@/constants/admin';

/**
 * Beeps and vibrates when an order id appears that was not in the previous list.
 * Browsers block audio until a tap, so sound is armed by `toggle()` from a button, which also mutes it again.
 */
export function useNewOrderAlert(orderIds: string[] | undefined) {
  const seen = useRef<Set<string> | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const [soundOn, setSoundOn] = useState(false);

  const beep = useCallback(() => {
    const ctx = audio.current;
    if (!ctx) return;
    const { frequencyHz, durationMs, repeats } = NEW_ORDER_ALERT;
    for (let i = 0; i < repeats; i += 1) {
      const start = ctx.currentTime + (i * durationMs * 1.6) / 1000;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = frequencyHz;
      gain.gain.setValueAtTime(0.25, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + durationMs / 1000);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + durationMs / 1000);
    }
  }, []);

  /** On: arms audio (needs this tap) and plays a test beep. Off: mutes and suspends audio. */
  const toggle = useCallback(() => {
    if (soundOn) {
      setSoundOn(false);
      void audio.current?.suspend();
      return;
    }
    audio.current ??= new AudioContext();
    void audio.current.resume();
    setSoundOn(true);
    beep();
  }, [beep, soundOn]);

  useEffect(() => {
    if (!orderIds) return;
    const previous = seen.current;
    seen.current = new Set(orderIds);
    if (!previous) return;
    const hasNew = orderIds.some((id) => !previous.has(id));
    if (!hasNew) return;
    if (soundOn) beep();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate([...NEW_ORDER_ALERT.vibratePattern]);
  }, [orderIds, soundOn, beep]);

  return { soundOn, toggle };
}
