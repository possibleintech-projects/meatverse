'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { NEW_ORDER_ALERT } from '@/constants/admin';

const SOUND_PREF_KEY = 'meatverse-admin-sound-v1';

/*
 * Sound state lives at module level, so it survives moving between admin pages. The choice is kept in
 * localStorage so a reload or reopening the app remembers it; browsers then only start audio after the
 * next tap anywhere on the page.
 */
let soundOn = readPref();
let audio: AudioContext | null = null;
let output: AudioNode | null = null;
const listeners = new Set<() => void>();

function readPref(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(SOUND_PREF_KEY) === '1';
  } catch {
    return false;
  }
}

function setSound(on: boolean) {
  soundOn = on;
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, on ? '1' : '0');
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
  if (!audio) {
    audio = new AudioContext();
    // A compressor lets the tones run near full volume without clipping into a crackle.
    const compressor = audio.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.ratio.value = 8;
    compressor.connect(audio.destination);
    output = compressor;
  }
  if (audio.state === 'suspended') void audio.resume();
}

/** Loud two-tone "ding-dong", repeated: square waves carry much further in a noisy kitchen than a soft sine beep. */
function chime() {
  if (!audio || !output || audio.state !== 'running') return;
  const ctx = audio;
  const { tonesHz, toneMs, gapMs, rounds, roundGapMs, volume, wave } = NEW_ORDER_ALERT;
  const roundMs = tonesHz.length * (toneMs + gapMs) + roundGapMs;
  for (let round = 0; round < rounds; round += 1) {
    tonesHz.forEach((frequency, index) => {
      const start = ctx.currentTime + (round * roundMs + index * (toneMs + gapMs)) / 1000;
      const end = start + toneMs / 1000;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
      gain.gain.setValueAtTime(volume, end - 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain).connect(output!);
      osc.start(start);
      osc.stop(end);
    });
  }
}

/**
 * The sound on/off switch, shared by every button that shows it (top bar, Live orders).
 * Browsers block audio until a tap, so turning it on arms audio from that tap and plays the chime once.
 */
export function useOrderSound() {
  const on = useSyncExternalStore(subscribe, () => soundOn, () => false);

  const toggle = useCallback(() => {
    if (soundOn) {
      setSound(false);
      void audio?.suspend();
      return;
    }
    armAudio();
    setSound(true);
    // resume() is async; chime once the context is actually running.
    void audio?.resume().then(chime);
  }, []);

  return { soundOn: on, toggle };
}

/**
 * Chimes and vibrates when an order id appears that was not in the previous list.
 * Mounted once in the admin shell, so it works on every admin page, also while the browser tab is in the background.
 */
export function useNewOrderAlert(orderIds: string[] | undefined) {
  const seen = useRef<Set<string> | null>(null);
  const { soundOn: on } = useOrderSound();

  // After a reload with sound remembered as on, wake audio on the first tap anywhere.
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

  useEffect(() => {
    if (!orderIds) return;
    const previous = seen.current;
    seen.current = new Set(orderIds);
    if (!previous) return;
    const hasNew = orderIds.some((id) => !previous.has(id));
    if (!hasNew) return;
    if (soundOn) chime();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate([...NEW_ORDER_ALERT.vibratePattern]);
  }, [orderIds]);
}
