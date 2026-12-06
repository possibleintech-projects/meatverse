import Image from 'next/image';
import { StoryChatBubble } from '@/components/story/StoryLineView';
import { StoryDishCard } from '@/components/story/StoryDishCard';
import { StoryRichText } from '@/components/story/StoryRichText';
import { StoryUpNext } from '@/components/story/StoryUpNext';
import { COPY } from '@/constants/copy';
import type { StoryChapter, StoryLine } from '@/constants/story';
import { chapterReadingMinutes } from '@/lib/story/reading-time';
import type { ReactNode } from 'react';

type StoryChapterViewProps = {
  chapter: StoryChapter;
  number: number;
  /** The teaser shown at the end of the chapter, when there is a following entry. */
  next?: { href: string; label: string; title: string; lead?: string; image: string };
  pager?: ReactNode;
};

/**
 * One chapter, laid out to read like an article: scene and caption, number, title and reading time,
 * a lead paragraph, the story (narration, chat bubbles, key line), the dishes it features, and an up-next teaser.
 */
export function StoryChapterView({ chapter, number, next, pager }: StoryChapterViewProps) {
  const first = chapter.lines[0];
  const lead = chapter.lead ?? (first?.kind === 'narration' ? first.text : undefined);
  const body = chapter.lead || first?.kind !== 'narration' ? chapter.lines : chapter.lines.slice(1);
  const minutes = chapterReadingMinutes(chapter);

  return (
    <article id={chapter.id} aria-labelledby={`${chapter.id}-title`}>
      <figure>
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_80px_-40px_rgba(255,43,43,0.45)]">
          <Image src={chapter.image} alt={chapter.alt} fill sizes="(min-width: 1280px) 944px, (min-width: 1024px) 66vw, 100vw" className="object-cover" />
        </div>
        <figcaption aria-hidden className="mt-3 max-w-3xl text-sm leading-relaxed text-muted md:text-[0.9375rem]">
          {chapter.alt}.
        </figcaption>
      </figure>

      <header className="mt-9 max-w-[65ch] md:mt-12">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold uppercase tracking-eyebrow">
          <span className="text-lime">
            {COPY.storyChapter} {String(number).padStart(2, '0')}
          </span>
          <span className="text-muted">
            {minutes} {COPY.storyMinRead}
          </span>
        </div>
        <h2 id={`${chapter.id}-title`} className="mt-3 font-display text-3xl font-black uppercase italic leading-[0.95] md:text-6xl md:leading-[0.92]">
          {chapter.title}
        </h2>
      </header>

      <div className="mt-7 max-w-[65ch] space-y-5 text-sm leading-relaxed text-foreground/85 md:mt-9 md:space-y-6 md:text-[1.25rem] md:leading-[1.7]">
        {lead ? (
          <p className="text-base font-medium leading-relaxed text-foreground md:text-[1.375rem] md:leading-[1.65]">
            <StoryRichText text={lead} />
          </p>
        ) : null}
        {groupLines(body).map((block, index) => {
          if (block.kind === 'chat') {
            return (
              <div key={index} className="grid gap-3 py-1 text-sm md:text-lg">
                {block.lines.map((line, i) => (line.kind === 'quote' ? <StoryChatBubble key={i} speaker={line.speaker} text={line.text} index={i} /> : null))}
              </div>
            );
          }
          const line = block.line;
          return line.kind === 'callout' ? (
            <blockquote
              key={index}
              className="border-l-2 border-crumb py-2 pl-5 font-display text-lg font-bold italic leading-snug text-foreground md:pl-6 md:text-[1.75rem] md:leading-snug"
            >
              <StoryRichText text={line.text} />
            </blockquote>
          ) : (
            <p key={index}>
              <StoryRichText text={line.text} />
            </p>
          );
        })}
      </div>

      {chapter.dishes?.length ? (
        <div className="mt-10 max-w-3xl md:mt-14">
          <StoryDishCard dishes={chapter.dishes} chapterId={chapter.id} />
        </div>
      ) : null}

      <div className="mt-10 max-w-3xl space-y-4 md:mt-12">
        {next ? <StoryUpNext {...next} /> : null}
        {pager}
      </div>
    </article>
  );
}

/** Keep back-and-forth quotes in one tight thread; narration and callouts stay in their own rows. */
function groupLines(lines: readonly StoryLine[]) {
  const blocks: Array<{ kind: 'chat'; lines: StoryLine[] } | { kind: 'single'; line: StoryLine }> = [];
  for (const line of lines) {
    const last = blocks.at(-1);
    if (line.kind === 'quote' && last?.kind === 'chat') {
      last.lines.push(line);
    } else if (line.kind === 'quote') {
      blocks.push({ kind: 'chat', lines: [line] });
    } else {
      blocks.push({ kind: 'single', line });
    }
  }
  return blocks;
}
