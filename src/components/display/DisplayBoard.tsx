'use client';

import Image from 'next/image';
import { LiveClock } from '@/components/display/LiveClock';
import { PreparingPanel, ReadyPanel } from '@/components/display/TvPanels';
import { ASSETS } from '@/constants/assets';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { SITE } from '@/constants/site';
import { useDisplayBoard } from '@/hooks/useDisplayBoard';
import type { DisplayBoard as Board } from '@/types/checkout';

const EMPTY: Board = { preparing: [], ready: [], recent: [] };

/** TV / tablet token board: Ready is the hero (left, wide), Preparing alongside. Stacks Ready-first on phones. */
export function DisplayBoard() {
  const { data } = useDisplayBoard();
  const board = data ?? EMPTY;

  return (
    <div className="flex min-h-dvh flex-col gap-3 bg-admin-canvas p-3 text-admin-ink md:h-dvh md:gap-5 md:p-6 lg:p-8">
      <header className="flex items-center gap-3 md:gap-5">
        <Image src={ASSETS.brand.mark} alt="" width={64} height={64} priority className="size-9 md:size-14" />
        <div className="min-w-0">
          <p className="font-display text-xl font-black uppercase italic leading-none md:text-4xl">{SITE.nameUpper}</p>
          <p className="mt-1 hidden text-sm text-admin-muted md:block lg:text-base">{CHECKOUT_COPY.displayHint}</p>
        </div>
        <div className="ml-auto flex items-center gap-3 md:gap-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neon-deep/40 bg-white px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-button text-neon-deep md:px-4 md:text-sm">
            <span className="size-2 animate-pulse rounded-full bg-neon-deep" aria-hidden />
            {CHECKOUT_COPY.displayLive}
          </span>
          <LiveClock className="font-display text-xl font-black tabular-nums md:text-4xl" />
        </div>
      </header>

      <main className="grid gap-3 md:min-h-0 md:flex-1 md:grid-cols-5 md:gap-5">
        <div className="flex min-h-0 flex-col md:col-span-3 [&>section]:flex-1">
          <ReadyPanel board={board} />
        </div>
        <div className="flex min-h-0 flex-col md:col-span-2 [&>section]:flex-1">
          <PreparingPanel board={board} />
        </div>
      </main>

      <footer className="rounded-full border border-admin-line bg-white px-4 py-2 text-center text-[0.65rem] font-semibold uppercase tracking-eyebrow text-admin-muted md:text-sm">
        {CHECKOUT_COPY.displayFooter}
      </footer>
    </div>
  );
}
