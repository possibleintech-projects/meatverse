import { ChevronLeft, ChevronRight } from 'lucide-react';
import { COPY } from '@/constants/copy';
import { storyEntryCue, type StoryEntry } from '@/lib/story/entries';
import { cn } from '@/lib/utils/cn';

type StoryPagerProps = {
  previous?: StoryEntry;
  next?: StoryEntry;
};

/** Previous and next chapter links that sit under the current chapter. */
export function StoryPager({ previous, next }: StoryPagerProps) {
  return (
    <nav aria-label={COPY.storyChapters} className="flex items-stretch justify-between gap-3">
      {previous ? (
        <PagerLink href={`#${previous.id}`} direction="prev" cue={storyEntryCue(previous)} title={previous.label} />
      ) : (
        <span />
      )}
      {next ? <PagerLink href={`#${next.id}`} direction="next" cue={storyEntryCue(next)} title={next.label} /> : <span />}
    </nav>
  );
}

function PagerLink({ href, direction, cue, title }: { href: string; direction: 'prev' | 'next'; cue: string; title: string }) {
  const next = direction === 'next';
  return (
    <a
      href={href}
      className={cn(
        'group flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2.5 transition hover:border-neon/40 sm:max-w-xs sm:flex-none sm:px-4',
        next && 'text-right sm:ml-auto',
      )}
    >
      {!next ? <ChevronLeft className="size-4 shrink-0 text-muted transition group-hover:-translate-x-0.5 group-hover:text-foreground" aria-hidden /> : null}
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-semibold uppercase tracking-eyebrow text-muted">{next ? COPY.storyNext : COPY.storyPrevious}</span>
        <span className="mt-0.5 block truncate text-sm font-semibold text-foreground">
          {cue}
          <span className="hidden text-muted sm:inline"> · {title}</span>
        </span>
      </span>
      {next ? <ChevronRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden /> : null}
    </a>
  );
}
