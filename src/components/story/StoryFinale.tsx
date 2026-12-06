import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { OrderButton } from '@/components/shared/OrderButton';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { STORY_FINALE } from '@/constants/story';

/** Finale: Gorvax finally tastes the can dessert. Ends with the menu and order actions. */
export function StoryFinale() {
  return (
    <section id="finale" aria-labelledby="finale-title" className="text-center">
      <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{STORY_FINALE.label}</p>
      <h2 id="finale-title" className="mx-auto mt-2 max-w-4xl font-display text-5xl font-black uppercase italic leading-display text-neon md:text-7xl">
        {STORY_FINALE.title}
      </h2>
      <figure className="mx-auto mt-8 max-w-5xl md:mt-12">
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line">
          <Image src={STORY_FINALE.image} alt={STORY_FINALE.alt} fill sizes="(min-width: 1024px) 900px, 100vw" className="object-cover" />
        </div>
        <figcaption aria-hidden className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-muted md:text-[0.9375rem]">
          {STORY_FINALE.alt}.
        </figcaption>
      </figure>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-12">
        <Link
          href={ROUTES.menu}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-lime/60 px-6 text-sm font-bold uppercase tracking-button text-lime transition hover:bg-lime hover:text-background md:min-h-14 md:px-8 md:text-base"
        >
          {COPY.browseMenu}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
        <OrderButton withChevron size="lg" />
      </div>
    </section>
  );
}
