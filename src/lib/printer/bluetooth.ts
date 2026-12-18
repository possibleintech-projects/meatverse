import { ADMIN_PRINT_COPY, PRINTER } from '@/constants/admin-print';

/** The slice of Web Bluetooth used here; TypeScript's DOM types do not include it. */
type Characteristic = {
  properties: { write: boolean; writeWithoutResponse: boolean };
  writeValueWithResponse(value: BufferSource): Promise<void>;
  writeValueWithoutResponse(value: BufferSource): Promise<void>;
};
type Service = { getCharacteristics(): Promise<Characteristic[]> };
type Server = { connected: boolean; connect(): Promise<Server>; disconnect(): void; getPrimaryServices(): Promise<Service[]> };
type Device = { id: string; name?: string; gatt?: Server; addEventListener(type: 'gattserverdisconnected', listener: () => void): void };
type Bluetooth = {
  requestDevice(options: { acceptAllDevices: boolean; optionalServices: readonly string[] }): Promise<Device>;
  getDevices?(): Promise<Device[]>;
};

export type PrinterState = { status: 'unsupported' | 'idle' | 'connecting' | 'connected'; name: string | null };

const bluetooth = (): Bluetooth | undefined => (typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { bluetooth?: Bluetooth }).bluetooth);

let state: PrinterState = { status: 'idle', name: null };
let device: Device | null = null;
let channel: Characteristic | null = null;
let queue: Promise<void> = Promise.resolve();
let restoring: Promise<void> | null = null;
const listeners = new Set<() => void>();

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
  snapshot: (): PrinterState => (bluetooth() ? state : UNSUPPORTED),
  serverSnapshot: (): PrinterState => SERVER,
};

/** Opens the GATT connection and finds the first characteristic that accepts writes. */
async function attach(next: Device): Promise<void> {
  set({ status: 'connecting', name: next.name ?? null });
  try {
    const server = await next.gatt?.connect();
    if (!server) throw new Error(ADMIN_PRINT_COPY.noWritable);
    for (const service of await server.getPrimaryServices()) {
      const found = (await service.getCharacteristics()).find((item) => item.properties.writeWithoutResponse || item.properties.write);
      if (found) {
        if (device !== next) next.addEventListener('gattserverdisconnected', () => set({ status: 'idle', name: next.name ?? null }));
        device = next;
        channel = found;
        localStorage.setItem(PRINTER.storageKey, next.id);
        set({ status: 'connected', name: next.name ?? null });
        return;
      }
    }
    server.disconnect();
    throw new Error(ADMIN_PRINT_COPY.noWritable);
  } catch (error) {
    set({ status: 'idle', name: next.name ?? null });
    throw error;
  }
}

/** Shows Chrome's device picker. Must run from a tap. */
export async function connectPrinter(): Promise<void> {
  const api = bluetooth();
  if (!api) throw new Error(ADMIN_PRINT_COPY.unsupported);
  let picked: Device;
  try {
    picked = await api.requestDevice({ acceptAllDevices: true, optionalServices: PRINTER.services });
  } catch {
    throw new Error(ADMIN_PRINT_COPY.cancelled);
  }
  await attach(picked);
}

/** After a reload, reconnects to the printer chosen before, where Chrome allows it without a tap. */
export function restorePrinter(): Promise<void> {
  // Every print button calls this on mount; only the first call does the work.
  restoring ??= (async () => {
    const api = bluetooth();
    const id = typeof localStorage === 'undefined' ? null : localStorage.getItem(PRINTER.storageKey);
    if (!api?.getDevices || !id || state.status !== 'idle') return;
    const known = (await api.getDevices().catch(() => [])).find((item) => item.id === id);
    if (known) await attach(known).catch(() => undefined);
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

/** Sends one print job. Jobs run one after another so a bill and a KOT never interleave. */
export function printBytes(bytes: Uint8Array): Promise<void> {
  const job = queue.then(async () => {
    if (!device || !channel) throw new Error(ADMIN_PRINT_COPY.notConnected);
    if (!device.gatt?.connected) await attach(device);
    if (!channel) throw new Error(ADMIN_PRINT_COPY.notConnected);
    await send(channel, bytes);
  });
  queue = job.catch(() => undefined);
  return job;
}

export const isPrinterReady = () => state.status === 'connected';
