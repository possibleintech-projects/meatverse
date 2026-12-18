import { CONTACT, SITE } from '@/constants/site';

/** Copy for the Bluetooth bill printer, the bill and the kitchen ticket (KOT). */
export const ADMIN_PRINT_COPY = {
  connect: 'Connect printer',
  connecting: 'Connecting…',
  reconnect: (name: string) => `Reconnect ${name}`,
  reconnecting: (name: string) => `Reconnecting ${name}…`,
  connected: (name: string) => `${name} connected`,
  testPrint: 'Test print',
  unsupported: 'Printing needs the Meatverse Admin app, or Chrome on an Android phone or tablet.',
  printBill: 'Print bill',
  printKot: 'Print KOT',
  billShort: 'Bill',
  kotShort: 'KOT',
  printing: 'Printing…',
  printed: 'Bill printed',
  kotPrinted: 'KOT printed',
  notConnected: 'Printer not connected. Connect it, then tap Print bill.',
  failed: (reason: string) => `Could not print: ${reason}`,
  noWritable: 'This printer has no writable Bluetooth channel.',
  cancelled: 'No printer chosen.',
  appNoAnswer: 'The app did not respond. Update Meatverse Admin to the latest APK, then try again.',
  bill: {
    /** CONTACT.address, broken by hand so each line fits the 32-character roll. */
    address: ['Sona Tower, 88, Palani Rd,', 'New Agraharam, Begambur,', 'Dindigul - 624001'],
    phone: `Ph: ${CONTACT.phone}`,
    token: 'TOKEN',
    item: 'ITEM',
    amount: 'AMOUNT',
    total: 'TOTAL',
    website: 'meatverse.in',
  },
  kot: {
    title: 'KOT',
    note: 'Note: ',
  },
  test: {
    title: `${SITE.nameUpper} PRINTER TEST`,
    body: 'If you can read this, bills will print here.',
  },
} as const;

/** Posiflow PSF588 and similar 58mm ESC/POS printers: 384 dots, 32 characters a line in font A. */
export const PRINTER = {
  columns: 32,
  /** Logo width in dots; a multiple of 8 for ESC/POS raster. */
  logoWidth: 160,
  /** Globe icon + website line at the foot of the bill: icon size and gap in dots, canvas font for the text. */
  website: { size: 26, gap: 8, font: 'bold 24px sans-serif' },
  /** Bytes per Bluetooth write; retried at the safe minimum if the printer rejects the larger size. */
  chunk: 100,
  safeChunk: 20,
  storageKey: 'meatverse-printer-id',
  /** Last printer's name, so after a reload the button can say "Reconnect PSF588". */
  nameKey: 'meatverse-printer-name',
  /** Android app only: Bluetooth address of the printer chosen there. */
  addressKey: 'meatverse-printer-address',
  /** Android app: give up on a native call after this long. pick waits for staff to choose, connect for the printer. */
  nativeTimeout: { pick: 90_000, connect: 20_000 },
  /** Reconnecting by itself after the link drops: delays double from baseDelay up to maxDelay, for this many tries. */
  retry: { attempts: 8, baseDelay: 1000, maxDelay: 30_000, advertWait: 10_000 },
  /** GATT services cheap Bluetooth receipt printers expose for printing. */
  services: [
    '000018f0-0000-1000-8000-00805f9b34fb',
    '0000ff00-0000-1000-8000-00805f9b34fb',
    '0000ffe0-0000-1000-8000-00805f9b34fb',
    '0000fee7-0000-1000-8000-00805f9b34fb',
    '0000ae30-0000-1000-8000-00805f9b34fb',
    '49535343-fe7d-4ae5-8fa9-9fafd205e455',
    'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  ],
} as const;
