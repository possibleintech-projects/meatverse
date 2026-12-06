import Image from 'next/image';
import { RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { PageWidth } from '@/components/shared/PageWidth';
import { StoryRichText } from '@/components/story/StoryRichText';
import { COPY } from '@/constants/copy';
import { STORY_CAST, STORY_CHAPTERS, STORY_FINALE } from '@/constants/story';
import { cn } from '@/lib/utils/cn';

const ROLE_TONE = { zarak: 'text-lime', zodiak: 'text-teal', gorvax: 'text-neon' } as const;
const CARD_TONE = {
  zarak: 'border-lime/30 hover:border-lime/70',
  zodiak: 'border-teal/30 hover:border-teal/70',
  gorvax: 'border-neon/30 hover:border-neon/70',
} as const;

/** Meet the characters: brand promise, the three portraits, then the arrival on Earth. */
export function StoryCast() {
  return (
    <section id="story-cast" className="scroll-mt-20 border-t border-line py-14 md:py-24">
      <PageWidth>
        <RevealGroup>
          <RevealItem>
            <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.storyCastEyebrow}</p>
            <h2 className="mt-2 font-display text-4xl font-black uppercase italic leading-display md:text-6xl">
              {STORY_CAST.eyebrow} <span className="block text-neon">{STORY_CAST.title}</span>
            </h2>
            <p className="mt-4 max-w-2xl text-sm text-muted md:text-lg">{STORY_CAST.lead}</p>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className="mt-10 grid grid-cols-3 gap-3 md:gap-6">
          {STORY_CAST.characters.map((character) => (
            <RevealItem key={character.id}>
              <figure
                className={cn(
                  'group overflow-hidden rounded-2xl border bg-surface transition duration-300',
                  CARD_TONE[character.id],
                )}
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Image
                    src={character.image}
                    alt={character.alt}
                    fill
                    sizes="(min-width: 1280px) 400px, 33vw"
                    className="object-cover transition duration-700 md:group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-surface to-transparent" aria-hidden />
                </div>
                <figcaption className="px-2 pb-3 pt-1 text-center md:px-4 md:pb-5">
                  <span className={cn('block text-[9px] font-bold uppercase tracking-eyebrow md:text-xs', ROLE_TONE[character.id])}>
                    {character.role}
                  </span>
                  <span className="mt-1 block font-display text-xl font-black uppercase italic leading-display md:text-4xl">
                    {character.name}
                  </span>
                </figcaption>
              </figure>
            </RevealItem>
          ))}
        </RevealGroup>

        <RevealGroup className="mt-12 grid items-center gap-6 md:mt-20 md:grid-cols-12 md:gap-10">
          <RevealItem className="md:col-span-7">
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-line">
              <Image src={STORY_CAST.image} alt={STORY_CAST.alt} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover" />
            </div>
          </RevealItem>
          <RevealItem className="md:col-span-5">
            <p className="text-sm leading-relaxed text-foreground/85 md:text-[1.1875rem] md:leading-[1.7]">
              <StoryRichText text={STORY_CAST.body} />
            </p>
          </RevealItem>
        </RevealGroup>

        <nav aria-label={COPY.storyChapters} className="mt-12 md:mt-16">
          <p className="text-xs font-semibold uppercase tracking-eyebrow text-muted">{COPY.storyChapters}</p>
          <ol className="mt-3 flex flex-wrap gap-2">
            {STORY_CHAPTERS.map((chapter, index) => (
              <li key={chapter.id}>
                <a
                  href={`#${chapter.id}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-xs font-semibold text-foreground/80 transition hover:border-lime/60 hover:text-lime md:text-sm"
                >
                  <span className="text-lime">{String(index + 1).padStart(2, '0')}</span>
                  {chapter.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#finale"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-neon/40 bg-surface px-4 text-xs font-semibold text-foreground/80 transition hover:border-neon hover:text-neon md:text-sm"
              >
                <span className="text-neon">{STORY_FINALE.label}</span>
                {STORY_FINALE.title}
              </a>
            </li>
          </ol>
        </nav>
      </PageWidth>
    </section>
  );
}
