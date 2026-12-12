'use client';

import { TokenBoard } from '@/components/display/TokenBoard';
import { SITE } from '@/constants/site';
import { useDisplayBoard } from '@/hooks/useDisplayBoard';

/** TV / tablet token board. Compact stacked layout on phones, two big columns from md. */
export function DisplayBoard() {
  const { data } = useDisplayBoard();

  return (
    <div className="flex min-h-dvh flex-col gap-3 bg-background p-3 md:h-dvh md:gap-6 md:p-8">
      <p className="font-display text-lg font-black uppercase italic tracking-wide md:text-4xl">{SITE.nameUpper}</p>
      <TokenBoard board={data} variant="tv" className="md:min-h-0 md:flex-1" />
    </div>
  );
}
