/** Shared admin class strings: compact on phones, roomier from md. Inputs are 16px on touch, or iOS zooms the page on focus. */
export const adminInput =
  'min-h-10 w-full rounded-xl border border-admin-line bg-admin-bg px-3 text-sm text-admin-ink outline-none transition focus:border-neon pointer-coarse:text-base md:min-h-11';

export const adminButton =
  'inline-flex min-h-9 items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold transition disabled:opacity-50 md:min-h-11 md:px-4 md:text-sm';

export const adminTitle = 'text-2xl font-bold tracking-tight text-admin-ink md:text-3xl';

export const adminPill = 'min-h-9 rounded-full px-3 text-xs font-semibold transition md:min-h-11 md:px-4 md:text-sm';

export function toPrice(value: string): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : null;
}
