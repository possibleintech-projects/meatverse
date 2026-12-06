import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { PageWidth } from '@/components/shared/PageWidth';
import { COPY } from '@/constants/copy';
import { STORY_PROLOGUE } from '@/constants/story';

/** Prologue: brand welcome over the Meatverse dishes. Text sits beside the food on desktop, below it on phones. */
export function StoryHero() {
  return (
    <section className="relative isolate overflow-hidden md:flex md:min-h-[calc(100svh-4.5rem)] md:items-center">
      <div className="relative aspect-[4/3] w-full md:absolute md:inset-0 md:-z-10 md:aspect-auto">
        <Image
          src={STORY_PROLOGUE.image}
          alt={STORY_PROLOGUE.alt}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="animate-zoom object-cover object-[72%_center] md:object-center"
        />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/10 to-transparent md:bg-linear-to-r md:from-background md:via-background/70 md:to-transparent" aria-hidden />
      </div>
      <PageWidth className="relative -mt-10 pb-12 md:mt-0 md:py-24">
        <RevealGroup className="max-w-xl">
          <RevealItem>
            <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.storyEyebrow}</p>
            <p className="mt-3 font-display text-2xl font-black uppercase italic leading-display text-foreground md:text-3xl">
              {STORY_PROLOGUE.eyebrow}
            </p>
            <h1 className="mt-1 font-display text-5xl font-black uppercase italic leading-display text-neon md:text-7xl">
              {STORY_PROLOGUE.title}
            </h1>
          </RevealItem>
          {STORY_PROLOGUE.lines.map((line) => (
            <RevealItem key={line}>
              <p className="mt-5 border-l-2 border-neon pl-4 text-base leading-relaxed text-foreground/85 md:text-lg">{line}</p>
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
