/**
 * Printing inside the Android staff app (capacitor.config.ts). The app's native ThermalPrinter plugin
 * (android/app/src/main/java/in/meatverse/admin/ThermalPrinterPlugin.java) talks Bluetooth Classic,
 * which Chrome's Web Bluetooth cannot. In a normal browser none of this runs.
 */
type ThermalPrinter = {
  pick(): Promise<{ address: string; name: string }>;
  connect(options: { address: string }): Promise<void>;
  write(options: { address: string; data: string }): Promise<void>;
  disconnect(): Promise<void>;
};

type CapacitorGlobal = { isNativePlatform?: () => boolean };

/** True only inside the APK: Capacitor injects window.Capacitor into the pages it loads. */
export const isNativeApp = (): boolean =>
  typeof window !== 'undefined' && Boolean((window as Window & { Capacitor?: CapacitorGlobal }).Capacitor?.isNativePlatform?.());

let plugin: Promise<ThermalPrinter> | null = null;

/**
 * Loaded on first use so the website bundle and server rendering never touch Capacitor.
 * The plugin proxy answers to any property, `then` included, so it must never be the value a promise resolves to:
 * the promise would call proxy.then(), a native method that does not exist, and wait forever. Resolve to a plain
 * object of wrappers instead.
 */
export function nativePrinter(): Promise<ThermalPrinter> {
  plugin ??= import('@capacitor/core').then(({ registerPlugin }) => {
    const proxy = registerPlugin<ThermalPrinter>('ThermalPrinter');
    return {
      pick: () => proxy.pick(),
      connect: (options) => proxy.connect(options),
      write: (options) => proxy.write(options),
      disconnect: () => proxy.disconnect(),
    };
  });
  return plugin;
}

/** Bytes to base64 for the native bridge, in slices so a large logo does not overflow the call stack. */
export function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

/** Native errors arrive as objects with a message; show that text, not "[object Object]". */
export function nativeMessage(cause: unknown, fallback: string): string {
  if (cause instanceof Error && cause.message) return cause.message;
  if (typeof cause === 'object' && cause && 'message' in cause && typeof cause.message === 'string') return cause.message;
  return fallback;
}
