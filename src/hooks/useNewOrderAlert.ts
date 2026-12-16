'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { NEW_ORDER_ALERT } from '@/constants/admin';

const SOUND_PREF_KEY = 'meatverse-admin-sound-v1';

/*
 * Sound state lives at module level, not in the component, so it survives moving between admin pages
 * (the Live Orders component unmounts on every sidebar click). The choice is also kept in sessionStorage
 * so a full reload remembers it; browsers then only start audio after the next tap anywhere on the page.
 */
let soundOn = readPref();
let audio: AudioContext | null = null;
const listeners = new Set<() => void>();

function readPref(): boolean {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(SOUND_PREF_KEY) === '1';
  } catch {
    return false;
  }
}

function setSound(on: boolean) {
  soundOn = on;
  try {
    window.sessionStorage.setItem(SOUND_PREF_KEY, on ? '1' : '0');
  } catch {
    // Preference just won't survive a reload.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** Creates or wakes the audio context. Only succeeds after a user gesture on the page. */
function armAudio() {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume();
}

function beep() {
  if (!audio || audio.state !== 'running') return;
  const ctx = audio;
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
}

/**
 * Beeps and vibrates when an order id appears that was not in the previous list.
 * Browsers block audio until a tap, so sound is armed by `toggle()` from a button, which also mutes it again.
 */
export function useNewOrderAlert(orderIds: string[] | undefined) {
  const seen = useRef<Set<string> | null>(null);
  const on = useSyncExternalStore(subscribe, () => soundOn, () => false);

  // After a full reload with sound remembered as on, wake audio on the first tap anywhere.
  useEffect(() => {
    if (!on || audio?.state === 'running') return;
    const wake = () => armAudio();
    window.addEventListener('pointerdown', wake, { once: true });
    window.addEventListener('keydown', wake, { once: true });
    return () => {
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
    };
  }, [on]);

  /** On: arms audio (needs this tap) and plays a test beep. Off: mutes and suspends audio. */
  const toggle = useCallback(() => {
    if (soundOn) {
      setSound(false);
      void audio?.suspend();
      return;
    }
    armAudio();
    setSound(true);
    // resume() is async; beep once the context is actually running.
    void audio?.resume().then(beep);
  }, []);

  useEffect(() => {
    if (!orderIds) return;
    const previous = seen.current;
    seen.current = new Set(orderIds);
    if (!previous) return;
    const hasNew = orderIds.some((id) => !previous.has(id));
    if (!hasNew) return;
    if (soundOn) beep();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate([...NEW_ORDER_ALERT.vibratePattern]);
  }, [orderIds]);

  return { soundOn: on, toggle };
}
