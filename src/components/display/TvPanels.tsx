import { CheckCircle2, Flame } from 'lucide-react';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { cn } from '@/lib/utils/cn';
import type { DisplayBoard } from '@/types/checkout';

const panel = 'flex min-h-0 flex-col rounded-2xl border-2 bg-white p-3 shadow-sm md:rounded-3xl md:p-6';
const heading = 'flex items-center gap-2 font-display font-black uppercase italic leading-none md:gap-3';
const count = 'ml-auto rounded-full px-2.5 py-0.5 font-sans text-xs font-bold not-italic tabular-nums text-white md:px-3 md:py-1 md:text-lg';
/** Fixed-size tiles so a few tokens never stretch to fill a TV-sized panel. */
const tile = 'flex size-16 items-center justify-center rounded-xl font-display font-black tabular-nums md:size-24 md:rounded-2xl xl:size-28';

/** Ready tokens appear as uniform green tiles. */
export function ReadyPanel({ board }: { board: DisplayBoard }) {
  const recent = new Set(board.recent);

  return (
    <section aria-label={CHECKOUT_COPY.displayReadyTitle} className={cn(panel, 'border-admin-green/60')}>
      <h2 className={cn(heading, 'text-xl text-admin-green-ink md:text-5xl')}>
        <CheckCircle2 className="size-5 shrink-0 md:size-10" aria-hidden />
        {CHECKOUT_COPY.displayReadyTitle}
        <span className={cn(count, 'bg-admin-green-ink')}>{board.ready.length}</span>
      </h2>

      {board.ready.length === 0 ? (
        <p className="m-auto py-10 text-center text-sm text-admin-muted md:text-2xl">{CHECKOUT_COPY.displayReadyEmpty}</p>
      ) : (
        <ul className="mt-3 flex flex-wrap content-start gap-2 overflow-hidden md:mt-6 md:gap-4">
          {board.ready.map((token) => (
            <li
              key={token}
              className={cn(tile, 'border-2 border-admin-green bg-admin-green-soft text-2xl text-admin-green-ink md:text-5xl', recent.has(token) && 'animate-pulse')}
            >
              {token}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Side panel: tokens the kitchen is cooking, oldest first. */
export function PreparingPanel({ board }: { board: DisplayBoard }) {
  return (
    <section aria-label={CHECKOUT_COPY.displayPreparing} className={cn(panel, 'border-neon-deep/40')}>
      <h2 className={cn(heading, 'text-xl text-neon-deep md:text-4xl')}>
        <Flame className="size-5 shrink-0 md:size-8" aria-hidden />
        {CHECKOUT_COPY.displayPreparing}
        <span className={cn(count, 'bg-neon-deep')}>{board.preparing.length}</span>
      </h2>
      {board.preparing.length === 0 ? (
        <p className="m-auto py-8 text-center text-sm text-admin-muted md:text-xl">{CHECKOUT_COPY.displayPreparingEmpty}</p>
      ) : (
        <ul className="mt-3 flex flex-wrap content-start gap-2 overflow-hidden md:mt-6 md:gap-3">
          {board.preparing.map((token) => (
            <li key={token} className={cn(tile, 'border border-admin-line bg-admin-soft text-xl text-admin-ink md:text-4xl')}>
              {token}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
