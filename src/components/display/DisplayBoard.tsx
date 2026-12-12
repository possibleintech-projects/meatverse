'use client';

import { useQuery } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { SITE } from '@/constants/site';
import { apiFetch } from '@/lib/api/fetcher';
import { cn } from '@/lib/utils/cn';
import type { DisplayBoard as Board } from '@/types/checkout';

function Column({ title, tokens, ready }: { title: string; tokens: number[]; ready: boolean }) {
  return (
    <section aria-label={title} className={cn('flex min-h-0 flex-col rounded-3xl border p-4 md:p-8', ready ? 'border-lime/60' : 'border-neon/40')}>
      <h2 className={cn('font-display text-4xl font-black uppercase italic md:text-6xl', ready ? 'text-lime' : 'text-neon')}>{title}</h2>
      <ul className="mt-4 grid flex-1 auto-rows-min grid-cols-3 gap-3 overflow-hidden md:mt-8 md:grid-cols-4 md:gap-5">
        {tokens.length === 0 ? <li className="font-display text-5xl text-muted">{CHECKOUT_COPY.displayEmpty}</li> : null}
        {tokens.map((token) => (
          <li key={token} className={cn('flex aspect-square items-center justify-center rounded-2xl font-display text-[clamp(2.5rem,7vw,6rem)] font-black tabular-nums', ready ? 'bg-lime text-background animate-glow' : 'bg-surface-raised text-foreground')}>
            {token}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** TV/tablet token board. Polls every two seconds. */
export function DisplayBoard() {
  const { data } = useQuery({
    queryKey: QUERY_KEYS.display,
    queryFn: () => apiFetch<Board>(API.display),
    refetchInterval: POLL_MS.display,
    staleTime: 0,
  });

  return (
    <div className="flex h-dvh flex-col gap-4 bg-background p-4 md:gap-6 md:p-8">
      <p className="font-display text-2xl font-black uppercase italic tracking-wide md:text-4xl">{SITE.nameUpper}</p>
      <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-2 md:gap-6">
        <Column title={CHECKOUT_COPY.displayPreparing} tokens={data?.preparing ?? []} ready={false} />
        <Column title={CHECKOUT_COPY.displayReady} tokens={data?.ready ?? []} ready />
      </div>
    </div>
  );
}
