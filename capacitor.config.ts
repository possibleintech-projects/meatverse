import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Android staff app: a window onto the live admin site, plus native Bluetooth printing
 * (src/lib/printer/native.ts talks to android/.../ThermalPrinterPlugin.java).
 * Website changes reach the app on the next open; rebuild the APK only when native code or this file changes.
 */
const config: CapacitorConfig = {
  appId: 'in.meatverse.admin',
  appName: 'Meatverse Admin',
  // Local files only for the offline page; the app itself loads from server.url.
  webDir: 'mobile/www',
  server: {
    // Origin only, never a path: Capacitor passes this to Android as the origin allowed to call native plugins,
    // and a URL with a path is rejected there, which left plugin calls (Connect printer) without an answer.
    url: 'https://meatverse.in',
    hostname: 'meatverse.in',
    appStartPath: '/admin',
    // Shown when the site cannot load (no internet); its Retry button goes back to the site.
    errorPath: 'offline.html',
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
