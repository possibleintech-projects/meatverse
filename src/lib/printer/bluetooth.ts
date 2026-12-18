import { ADMIN_PRINT_COPY, PRINTER } from '@/constants/admin-print';
import { isNativeApp, nativeMessage, nativePrinter, toBase64 } from '@/lib/printer/native';

/** The slice of Web Bluetooth used here; TypeScript's DOM types do not include it. */
type Characteristic = {
  properties: { write: boolean; writeWithoutResponse: boolean };
  writeValueWithResponse(value: BufferSource): Promise<void>;
  writeValueWithoutResponse(value: BufferSource): Promise<void>;
};
type Service = { getCharacteristics(): Promise<Characteristic[]> };
type Server = { connected: boolean; connect(): Promise<Server>; disconnect(): void; getPrimaryServices(): Promise<Service[]> };
type Device = {
  id: string;
  name?: string;
  gatt?: Server;
  addEventListener(type: 'gattserverdisconnected' | 'advertisementreceived', listener: () => void): void;
  removeEventListener(type: 'advertisementreceived', listener: () => void): void;
  watchAdvertisements?(options?: { signal?: AbortSignal }): Promise<void>;
};
type Bluetooth = {
  requestDevice(options: { acceptAllDevices: boolean; optionalServices: readonly string[] }): Promise<Device>;
  getDevices?(): Promise<Device[]>;
};

/**
 * idle: no link. `name` is the last printer used, so the button can say "Reconnect PSF588".
 * reconnecting: the link dropped (printer slept, page reloaded) and it is being brought back without a tap.
 */
export type PrinterState = { status: 'unsupported' | 'idle' | 'connecting' | 'reconnecting' | 'connected'; name: string | null };

const bluetooth = (): Bluetooth | undefined => (typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { bluetooth?: Bluetooth }).bluetooth);
const storedName = () => (typeof localStorage === 'undefined' ? null : localStorage.getItem(PRINTER.nameKey));

let state: PrinterState = { status: 'idle', name: null };
let device: Device | null = null;
let channel: Characteristic | null = null;
let queue: Promise<void> = Promise.resolve();
let restoring: Promise<void> | null = null;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let retryCount = 0;
const listeners = new Set<() => void>();
const watched = new WeakSet<Device>();

function set(next: PrinterState) {
  state = next;
  listeners.forEach((listener) => listener());
}

// Fixed objects: useSyncExternalStore needs the same reference back while nothing has changed.
const UNSUPPORTED: PrinterState = { status: 'unsupported', name: null };
const SERVER: PrinterState = { status: 'idle', name: null };

export const printerStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  snapshot: (): PrinterState => (bluetooth() || isNativeApp() ? state : UNSUPPORTED),
  serverSnapshot: (): PrinterState => SERVER,
};

function stopRetrying() {
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null;
  retryCount = 0;
}

/** Brings a dropped link back on its own: 1s, 2s, 4s… up to PRINTER.retry.maxDelay, for PRINTER.retry.attempts tries. */
function scheduleReconnect(target: Device) {
  if (retryTimer || device !== target) return;
  if (retryCount >= PRINTER.retry.attempts) {
    retryCount = 0;
    set({ status: 'idle', name: target.name ?? storedName() });
    return;
  }
  set({ status: 'reconnecting', name: target.name ?? storedName() });
  const delay = Math.min(PRINTER.retry.baseDelay * 2 ** retryCount, PRINTER.retry.maxDelay);
  retryCount += 1;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    if (device !== target || state.status === 'connected') return;
    attach(target, { quiet: true }).catch(() => scheduleReconnect(target));
  }, delay);
}

/** Opens the GATT connection and finds the first characteristic that accepts writes. */
async function attach(next: Device, { quiet = false } = {}): Promise<void> {
  if (!quiet) set({ status: 'connecting', name: next.name ?? null });
  try {
    const server = await next.gatt?.connect();
    if (!server) throw new Error(ADMIN_PRINT_COPY.noWritable);
    for (const service of await server.getPrimaryServices()) {
      const found = (await service.getCharacteristics()).find((item) => item.properties.writeWithoutResponse || item.properties.write);
      if (found) {
        if (!watched.has(next)) {
          watched.add(next);
          // The printer went to sleep or out of range: keep the device and reconnect, instead of asking for a tap.
          next.addEventListener('gattserverdisconnected', () => {
            channel = null;
            if (device === next) scheduleReconnect(next);
          });
        }
        device = next;
        channel = found;
        stopRetrying();
        localStorage.setItem(PRINTER.storageKey, next.id);
        if (next.name) localStorage.setItem(PRINTER.nameKey, next.name);
        set({ status: 'connected', name: next.name ?? null });
        return;
      }
    }
    server.disconnect();
    throw new Error(ADMIN_PRINT_COPY.noWritable);
  } catch (error) {
    if (!quiet) set({ status: 'idle', name: next.name ?? storedName() });
    throw error;
  }
}

/** Waits until a remembered printer is seen advertising, so a reconnect after reload does not fail while it is out of reach. */
async function waitForAdvert(target: Device): Promise<void> {
  if (!target.watchAdvertisements) return;
  const abort = new AbortController();
  try {
    await new Promise<void>((resolve, reject) => {
      const seen = () => resolve();
      const timer = setTimeout(() => reject(new Error(ADMIN_PRINT_COPY.notConnected)), PRINTER.retry.advertWait);
      target.addEventListener('advertisementreceived', seen);
      abort.signal.addEventListener('abort', () => {
        clearTimeout(timer);
        target.removeEventListener('advertisementreceived', seen);
      });
      target.watchAdvertisements?.({ signal: abort.signal }).catch(reject);
    });
  } finally {
    abort.abort();
  }
}

/* ---------- Android app: Bluetooth Classic through the native plugin ---------- */

/** Printer chosen in the app, kept across restarts; the native side reconnects to it on every print. */
let nativeAddress: string | null = null;

async function nativeAttach(address: string, name: string | null, quiet: boolean): Promise<void> {
  if (!quiet) set({ status: 'connecting', name });
  try {
    await withTimeout((await nativePrinter()).connect({ address }), PRINTER.nativeTimeout.connect);
    nativeAddress = address;
    localStorage.setItem(PRINTER.addressKey, address);
    if (name) localStorage.setItem(PRINTER.nameKey, name);
    set({ status: 'connected', name });
  } catch (cause) {
    set({ status: 'idle', name });
    throw new Error(nativeMessage(cause, ADMIN_PRINT_COPY.notConnected));
  }
}

/** A native call that never answers (bridge not reachable) must end in a message, not a button that does nothing. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(ADMIN_PRINT_COPY.appNoAnswer)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (cause) => {
        clearTimeout(timer);
        reject(cause);
      },
    );
  });
}

async function nativeConnect(): Promise<void> {
  set({ status: 'connecting', name: storedName() });
  let picked: { address: string; name: string };
  try {
    const printer = await nativePrinter();
    picked = await withTimeout(printer.pick(), PRINTER.nativeTimeout.pick);
  } catch (cause) {
    set({ status: 'idle', name: storedName() });
    throw new Error(nativeMessage(cause, ADMIN_PRINT_COPY.cancelled));
  }
  await nativeAttach(picked.address, picked.name, false);
}

async function nativeRestore(): Promise<void> {
  const address = localStorage.getItem(PRINTER.addressKey);
  if (!address) return;
  nativeAddress = address;
  set({ status: 'reconnecting', name: storedName() });
  // Printer off or away: the button then reads "Reconnect <name>", and printing still tries it.
  await nativeAttach(address, storedName(), true).catch(() => undefined);
}

async function nativeSend(bytes: Uint8Array): Promise<void> {
  if (!nativeAddress) throw new Error(ADMIN_PRINT_COPY.notConnected);
  try {
    await (await nativePrinter()).write({ address: nativeAddress, data: toBase64(bytes) });
    if (state.status !== 'connected') set({ status: 'connected', name: storedName() });
  } catch (cause) {
    set({ status: 'idle', name: storedName() });
    throw new Error(nativeMessage(cause, ADMIN_PRINT_COPY.notConnected));
  }
}

/* ---------- Shared entry points ---------- */

/**
 * Connect button. Reuses the printer this page already knows (no picker), otherwise shows Chrome's device picker.
 * Must run from a tap.
 */
export async function connectPrinter(): Promise<void> {
  if (isNativeApp()) return nativeConnect();
  const api = bluetooth();
  if (!api) throw new Error(ADMIN_PRINT_COPY.unsupported);
  if (device) {
    stopRetrying();
    const known = device;
    try {
      return await attach(known);
    } catch {
      // Fall through to the picker: the user may want a different printer.
    }
  }
  let picked: Device;
  try {
    picked = await api.requestDevice({ acceptAllDevices: true, optionalServices: PRINTER.services });
  } catch {
    throw new Error(ADMIN_PRINT_COPY.cancelled);
  }
  stopRetrying();
  await attach(picked);
}

/**
 * After a reload, reconnects to the printer chosen before without a tap, where Chrome allows it
 * (navigator.bluetooth.getDevices). Runs once per page load; leaving and coming back to a page keeps the link.
 */
export function restorePrinter(): Promise<void> {
  restoring ??= (async () => {
    if (isNativeApp()) return nativeRestore();
    const api = bluetooth();
    if (!api || state.status !== 'idle' || device) return;
    const id = localStorage.getItem(PRINTER.storageKey);
    if (!id) return;
    set({ status: 'idle', name: storedName() });
    if (!api.getDevices) return;
    const known = (await api.getDevices().catch(() => [] as Device[])).find((item) => item.id === id);
    if (!known) return;
    device = known;
    set({ status: 'reconnecting', name: known.name ?? storedName() });
    try {
      await attach(known, { quiet: true });
    } catch {
      try {
        await waitForAdvert(known);
        await attach(known, { quiet: true });
      } catch {
        scheduleReconnect(known);
      }
    }
  })();
  return restoring;
}

/** Writes in chunks. If the printer rejects a chunk, drops to 20-byte writes from that point, so nothing prints twice. */
async function send(target: Characteristic, bytes: Uint8Array) {
  let size: number = PRINTER.chunk;
  for (let i = 0; i < bytes.length; ) {
    const piece = bytes.slice(i, i + size);
    try {
      if (target.properties.writeWithoutResponse) await target.writeValueWithoutResponse(piece);
      else await target.writeValueWithResponse(piece);
      i += size;
    } catch (error) {
      if (size === PRINTER.safeChunk) throw error;
      size = PRINTER.safeChunk;
    }
  }
}

/** Sends one print job. Jobs run one after another so a bill and a KOT never interleave. Reconnects first if the link dropped. */
export function printBytes(bytes: Uint8Array): Promise<void> {
  const job = queue.then(async () => {
    if (isNativeApp()) return nativeSend(bytes);
    if (!device) throw new Error(ADMIN_PRINT_COPY.notConnected);
    if (!device.gatt?.connected || !channel) {
      stopRetrying();
      await attach(device);
    }
    if (!channel) throw new Error(ADMIN_PRINT_COPY.notConnected);
    await send(channel, bytes);
  });
  queue = job.catch(() => undefined);
  return job;
}

/** True when a print can be attempted now: connected, or a known printer that printBytes will reconnect to. */
export const isPrinterReady = () =>
  (device !== null || nativeAddress !== null) && (state.status === 'connected' || state.status === 'reconnecting');
