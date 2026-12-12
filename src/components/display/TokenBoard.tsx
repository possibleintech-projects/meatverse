import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { cn } from '@/lib/utils/cn';
import type { DisplayBoard } from '@/types/checkout';

type Variant = 'tv' | 'compact';

type ColumnProps = {
  title: string;
  tokens: number[];
  ready: boolean;
  variant: Variant;
  highlight?: number | null;
};

const STYLES: Record<Variant, { section: string; title: string; list: string; tile: string }> = {
  tv: {
    section: 'rounded-2xl p-3 md:min-h-0 md:rounded-3xl md:p-8',
    title: 'text-2xl md:text-6xl',
    list: 'mt-3 grid-cols-5 gap-2 sm:grid-cols-6 md:mt-8 md:grid-cols-4 md:gap-5',
    tile: 'rounded-xl text-2xl md:rounded-2xl md:text-[clamp(2.5rem,7vw,6rem)]',
  },
  compact: {
    section: 'rounded-2xl p-3 md:p-4',
    title: 'text-lg md:text-xl',
    list: 'mt-2 grid-cols-6 gap-1.5 sm:grid-cols-8 md:grid-cols-6',
    tile: 'rounded-lg text-base md:text-lg',
  },
};

function Column({ title, tokens, ready, variant, highlight }: ColumnProps) {
  const style = STYLES[variant];
  return (
    <section aria-label={title} className={cn('flex flex-col border', style.section, ready ? 'border-lime/60' : 'border-neon/40')}>
      <h2 className={cn('font-display font-black uppercase italic leading-none', style.title, ready ? 'text-lime' : 'text-neon')}>
        {title} <span className="text-muted">({tokens.length})</span>
      </h2>
      <ul className={cn('grid auto-rows-min', style.list)}>
        {tokens.length === 0 ? <li className="col-span-full text-sm text-muted">{CHECKOUT_COPY.displayEmpty}</li> : null}
        {tokens.map((token) => {
          const mine = token === highlight;
          return (
            <li
              key={token}
              aria-current={mine ? 'true' : undefined}
              className={cn(
                'flex aspect-square items-center justify-center font-display font-black tabular-nums',
                style.tile,
                ready ? 'bg-lime text-background' : 'bg-surface-raised text-foreground',
                ready && variant === 'tv' && 'animate-glow',
                mine && 'ring-2 ring-neon ring-offset-2 ring-offset-background',
              )}
            >
              {token}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type TokenBoardProps = {
  board: DisplayBoard | undefined;
  variant: Variant;
  /** The customer's own token, ringed in neon. */
  highlight?: number | null;
  className?: string;
};

export function TokenBoard({ board, variant, highlight, className }: TokenBoardProps) {
  return (
    <div className={cn('grid gap-3', variant === 'tv' ? 'md:grid-cols-2 md:gap-6' : 'sm:grid-cols-2', className)}>
      <Column title={CHECKOUT_COPY.displayPreparing} tokens={board?.preparing ?? []} ready={false} variant={variant} highlight={highlight} />
      <Column title={CHECKOUT_COPY.displayReady} tokens={board?.ready ?? []} ready variant={variant} highlight={highlight} />
    </div>
  );
}
