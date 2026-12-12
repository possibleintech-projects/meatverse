/** Accent tones for admin cards and bars. Green = money in / done, amber = waiting, red = brand / needs action. */
export type Tone = 'green' | 'red' | 'amber' | 'ink';

export const TONE = {
  green: { band: 'bg-lime', fill: 'bg-admin-green', text: 'text-admin-green-ink', soft: 'bg-admin-green-soft' },
  red: { band: 'bg-neon-deep', fill: 'bg-neon-deep', text: 'text-neon-deep', soft: 'bg-admin-red-soft' },
  amber: { band: 'bg-admin-amber', fill: 'bg-admin-amber', text: 'text-admin-amber-ink', soft: 'bg-admin-amber-soft' },
  ink: { band: 'bg-admin-ink', fill: 'bg-admin-ink', text: 'text-admin-ink', soft: 'bg-admin-soft' },
} as const satisfies Record<Tone, { band: string; fill: string; text: string; soft: string }>;
