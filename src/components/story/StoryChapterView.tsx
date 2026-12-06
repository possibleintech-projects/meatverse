import Image from 'next/image';
import { RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { StoryLineView } from '@/components/story/StoryLineView';
import { PageWidth } from '@/components/shared/PageWidth';
import { COPY } from '@/constants/copy';
import type { StoryChapter, StoryLine } from '@/constants/story';
import { cn } from '@/lib/utils/cn';

type StoryChapterViewProps = {
  chapter: StoryChapter;
  number: number;
  reverse?: boolean;
};

/** One chapter: the scene, then its title, narration and labelled quotes. Sides alternate on desktop. */
export function StoryChapterView({ chapter, number, reverse = false }: StoryChapterViewProps) {
  return (
    <section id={chapter.id} aria-labelledby={`${chapter.id}-title`} className="scroll-mt-20 border-t border-line py-14 md:py-24">
      <PageWidth>
        <RevealGroup className="grid items-center gap-7 md:grid-cols-12 md:gap-12">
          <RevealItem className={cn('md:col-span-7', reverse && 'md:order-2')}>
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_80px_-40px_rgba(255,43,43,0.45)]">
              <Image src={chapter.image} alt={chapter.alt} fill sizes="(min-width: 1280px) 720px, (min-width: 768px) 58vw, 100vw" className="object-cover" />
            </div>
          </RevealItem>
          <RevealItem className={cn('md:col-span-5', reverse && 'md:order-1')}>
            <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">
              {COPY.storyChapter} {String(number).padStart(2, '0')}
            </p>
            <h2 id={`${chapter.id}-title`} className="mt-2 font-display text-3xl font-black uppercase italic leading-display md:text-5xl">
              {chapter.title}
            </h2>
            {chapter.lead ? <p className="mt-3 text-base font-semibold text-foreground/90 md:text-lg">{chapter.lead}</p> : null}
            <div className="mt-6 grid gap-4">
              {groupLines(chapter.lines).map((block, index) =>
                block.kind === 'chat' ? (
                  <div key={index} className="grid gap-3">
                    {block.lines.map((line, i) => (
                      <StoryLineView key={i} line={line} index={i} />
                    ))}
                  </div>
                ) : (
                  <StoryLineView key={index} line={block.line} />
                ),
              )}
            </div>
          </RevealItem>
        </RevealGroup>
      </PageWidth>
    </section>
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
