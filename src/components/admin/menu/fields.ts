/** Shared admin class strings: compact on phones, roomier from md. */
export const adminInput =
  'min-h-10 w-full rounded-xl border border-admin-line bg-admin-bg px-3 text-sm text-admin-ink outline-none transition focus:border-neon md:min-h-11';

export const adminButton =
  'inline-flex min-h-9 items-center justify-center gap-2 rounded-full px-3 text-xs font-bold uppercase tracking-button transition disabled:opacity-50 md:min-h-11 md:px-4 md:text-sm';

export const adminTitle = 'font-display text-2xl font-black uppercase italic md:text-3xl';

export const adminPill = 'min-h-9 rounded-full px-3 text-xs font-bold uppercase tracking-button transition md:min-h-11 md:px-4 md:text-sm';

export function toPrice(value: string): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : null;
}
