export const adminInput =
  'min-h-11 w-full rounded-xl border border-admin-line bg-admin-bg px-3 text-sm text-admin-ink outline-none transition focus:border-neon';

export const adminButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold uppercase tracking-button transition disabled:opacity-50';

export function toPrice(value: string): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : null;
}
