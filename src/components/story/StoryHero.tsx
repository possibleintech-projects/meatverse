import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { PageWidth } from '@/components/shared/PageWidth';
import { StoryRichText } from '@/components/story/StoryRichText';
import { COPY } from '@/constants/copy';
import { STORY_PROLOGUE } from '@/constants/story';

/** Prologue: brand welcome over the Meatverse dishes. Text sits beside the food on desktop, below it on phones. */
export function StoryHero() {
  return (
    <section className="relative isolate xl:flex xl:min-h-[calc(100svh-4.5rem)] xl:items-center">
      <div className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden xl:block">
        <Image
          src={STORY_PROLOGUE.image}
          alt={STORY_PROLOGUE.alt}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="animate-zoom object-cover object-center"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/70 to-transparent" aria-hidden />
      </div>

      <PageWidth className="relative pb-14 md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-center md:gap-10 md:py-16 lg:gap-14 lg:py-20 xl:block xl:py-24">
        <div className="relative -mx-4 aspect-[4/3] overflow-hidden sm:-mx-6 sm:aspect-[16/10] md:order-2 md:mx-0 md:aspect-[4/5] md:rounded-3xl md:border md:border-line xl:hidden">
          <Image
            src={STORY_PROLOGUE.image}
            alt={STORY_PROLOGUE.alt}
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 768px) 46vw, 100vw"
            className="object-cover object-[72%_center]"
          />
          <div className="absolute inset-0 bg-linear-to-t from-background via-background/15 to-transparent md:from-background/20 md:via-transparent" aria-hidden />
        </div>

        <RevealGroup className="relative -mt-10 max-w-xl ps-[0.18em] md:order-1 md:mt-0">
          <RevealItem>
            <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.storyEyebrow}</p>
            <p className="mt-3 font-display text-2xl font-black uppercase italic leading-display text-foreground md:text-3xl">
              {STORY_PROLOGUE.eyebrow}
            </p>
            <h1 className="mt-1 font-display text-5xl font-black uppercase italic leading-display text-neon md:text-6xl lg:text-6xl xl:text-7xl">
              {STORY_PROLOGUE.title}
            </h1>
          </RevealItem>
          {STORY_PROLOGUE.lines.map((line) => (
            <RevealItem key={line}>
              <p className="mt-5 border-l-2 border-neon pl-4 text-base leading-relaxed text-foreground/85 md:text-lg"><StoryRichText text={line} /></p>
            </RevealItem>
          ))}
          <RevealItem>
            <a
              href="#story-cast"
              className="mt-8 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-eyebrow text-muted transition hover:text-lime"
            >
              {STORY_PROLOGUE.cue}
              <ChevronDown className="animate-float size-5 text-neon" aria-hidden />
            </a>
          </RevealItem>
        </RevealGroup>
      </PageWidth>
    </section>
  );
}
