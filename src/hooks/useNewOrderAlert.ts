'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { NEW_ORDER_ALERT } from '@/constants/admin';

const SOUND_PREF_KEY = 'meatverse-admin-sound-v1';
const VOLUME_PREF_KEY = 'meatverse-admin-volume-v1';

/*
 * Sound state (on/off and volume) lives at module level, so it survives moving between admin pages. Both are kept in
 * localStorage so a reload or reopening the app remembers it; browsers then only start audio after the
 * next tap anywhere on the page.
 */
let soundOn = readPref();
let volume = readVolume();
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

/** Saved volume (0.1–2), or the default when none is saved yet. */
function readVolume(): number {
  try {
    const saved = typeof window === 'undefined' ? NaN : Number(window.localStorage.getItem(VOLUME_PREF_KEY));
    return Number.isFinite(saved) && saved > 0 ? clampVolume(saved) : NEW_ORDER_ALERT.volume;
  } catch {
    return NEW_ORDER_ALERT.volume;
  }
}

function clampVolume(value: number): number {
  return Math.min(NEW_ORDER_ALERT.maxVolume, Math.max(NEW_ORDER_ALERT.minVolume, value));
}

function storeVolume(value: number) {
  volume = clampVolume(value);
  try {
    window.localStorage.setItem(VOLUME_PREF_KEY, String(volume));
  } catch {
    // Volume just won't survive a reload.
  }
  listeners.forEach((notify) => notify());
}

/**
 * Above 100% a pure tone cannot get any louder without clipping, so the boost reshapes it instead: a soft-clip curve
 * that squares the wave off more as the boost grows. Same pitch, fuller and more piercing, peak still at full scale.
 */
const boostCurves = new Map<number, Float32Array<ArrayBuffer>>();
function boostCurve(drive: number): Float32Array<ArrayBuffer> {
  const key = Math.round(drive * 100);
  let curve = boostCurves.get(key);
  if (!curve) {
    curve = new Float32Array(1024);
    const k = 1 + (drive - 1) * 4;
    for (let i = 0; i < curve.length; i += 1) {
      const x = (i / (curve.length - 1)) * 2 - 1;
      curve[i] = Math.tanh(k * x) / Math.tanh(k);
    }
    boostCurves.set(key, curve);
  }
  return curve;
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
    output = audio.destination;
  }
  if (audio.state === 'suspended') void audio.resume();
}

/**
 * The original new-order beep (one tone, repeated), made loud: full volume instead of 25%, and each beep holds
 * at full volume before a short fade, instead of fading away from the first moment.
 */
function beep() {
  if (!audio || !output || audio.state !== 'running') return;
  const ctx = audio;
  const { frequencyHz, durationMs, repeats } = NEW_ORDER_ALERT;
  // Up to 100%: plain volume. Above: full volume through the boost curve.
  const level = Math.min(volume, 1);
  let target: AudioNode = output;
  if (volume > 1) {
    const shaper = ctx.createWaveShaper();
    shaper.curve = boostCurve(volume);
    shaper.oversample = '4x';
    shaper.connect(output);
    target = shaper;
  }
  for (let i = 0; i < repeats; i += 1) {
    const start = ctx.currentTime + (i * durationMs * 1.6) / 1000;
    const end = start + durationMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequencyHz;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + 0.01);
    gain.gain.setValueAtTime(level, end - 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(target);
    osc.start(start);
    osc.stop(end);
  }
}

/**
 * The sound on/off switch, shared by every button that shows it (top bar, Live orders).
 * Browsers block audio until a tap, so turning it on arms audio from that tap and plays the beep once.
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
    // resume() is async; beep once the context is actually running.
    void audio?.resume().then(beep);
  }, []);

  return { soundOn: on, toggle };
}

/** Volume slider state (0.1–2, where 1 is 100%), saved on this device, plus a test beep that also arms audio. */
export function useOrderVolume() {
  const current = useSyncExternalStore(subscribe, () => volume, () => NEW_ORDER_ALERT.volume);
  const setVolume = useCallback((value: number) => storeVolume(value), []);
  const test = useCallback(() => {
    armAudio();
    void audio?.resume().then(beep);
  }, []);
  return { volume: current, setVolume, test };
}

/**
 * Beeps and vibrates when an order id appears that was not in the previous list.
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
    if (soundOn) beep();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate([...NEW_ORDER_ALERT.vibratePattern]);
  }, [orderIds]);
}
