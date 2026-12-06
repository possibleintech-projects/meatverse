'use client';

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, X } from 'lucide-react';
import { easeOut } from '@/components/motion/variants';
import { PageWidth } from '@/components/shared/PageWidth';
import { StoryChapterView } from '@/components/story/StoryChapterView';
import { StoryFinale } from '@/components/story/StoryFinale';
import { StoryPager } from '@/components/story/StoryPager';
import { COPY } from '@/constants/copy';
import { STORY_CHAPTERS } from '@/constants/story';
import { STORY_ENTRIES, STORY_FIRST_ID, storyEntryCue, storyEntryIndex, storyHashId } from '@/lib/story/entries';
import { getStoryLocation, setStoryLocation, subscribeStoryLocation } from '@/lib/story/hash';
import { cn } from '@/lib/utils/cn';

const HEADER_OFFSET = 72;

/**
 * One-chapter reader: a static chapter list on the left (and a sheet on phones),
 * with only the chosen chapter on the right. The hash, back button and in-page
 * #chapter links all stay in sync, including on a static export.
 */
export function StoryReader() {
  const reduce = useReducedMotion();
  const sheetId = useId();
  const activeId = useSyncExternalStore(subscribeStoryLocation, getStoryLocation, () => STORY_FIRST_ID);
  const [sheetOpen, setSheetOpen] = useState(false);
  const skipScroll = useRef(!storyHashId());

  const activeIndex = Math.max(0, storyEntryIndex(activeId));
  const active = STORY_ENTRIES[activeIndex] ?? STORY_ENTRIES[0];
  const previous = STORY_ENTRIES[activeIndex - 1];
  const next = STORY_ENTRIES[activeIndex + 1];

  const scrollToReader = useCallback(
    (behavior?: ScrollBehavior) => {
      const el = document.getElementById('story-reader');
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top: Math.max(0, top), behavior: behavior ?? (reduce ? 'auto' : 'smooth') });
    },
    [reduce],
  );

  useEffect(() => {
    if (skipScroll.current) {
      skipScroll.current = false;
      if (!storyHashId()) return;
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToReader('auto')));
      return;
    }
    if (!storyHashId()) return;
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToReader()));
  }, [activeId, scrollToReader]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as HTMLElement | null)?.closest('a[href^="#"]');
      if (!(link instanceof HTMLAnchorElement)) return;
      const id = new URL(link.href, window.location.href).hash.replace(/^#/, '');
      if (!STORY_ENTRIES.some((entry) => entry.id === id)) return;
      event.preventDefault();
      setSheetOpen(false);
      setStoryLocation(id);
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToReader()));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [scrollToReader]);

  useEffect(() => {
    if (!sheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [sheetOpen]);

  const chapter = active.kind === 'chapter' ? STORY_CHAPTERS.find((item) => item.id === active.id) : undefined;

  return (
    <div id="story-reader" className="border-t border-line">
      <div className="sticky top-18 z-30 border-b border-line bg-background/95 md:hidden">
        <button
          type="button"
          className="mx-auto flex h-11 w-full max-w-7xl items-center justify-between gap-3 px-4 text-left text-[11px] font-semibold uppercase tracking-eyebrow sm:px-6 md:px-8"
          aria-expanded={sheetOpen}
          aria-controls={sheetId}
          aria-haspopup="dialog"
          onClick={() => setSheetOpen(true)}
        >
          <span className="min-w-0 truncate text-foreground/80">
            <span className="text-lime">{active.number ? `${COPY.storyChapter} ${active.number}` : active.label}</span>
            {active.number ? (
              <>
                <span className="text-muted"> · </span>
                {active.label}
              </>
            ) : null}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-muted">
            {COPY.storyChapters}
            <ChevronDown className="size-4" aria-hidden />
            <span className="sr-only">{COPY.storyOpenChapters}</span>
          </span>
        </button>
      </div>

      <PageWidth className="pt-8 md:pt-12 lg:pb-16">
        <div className="md:grid md:grid-cols-[11rem_minmax(0,1fr)] md:gap-8 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-16">
          <aside className="hidden md:sticky md:top-24 md:block md:h-fit md:self-start">
            <nav aria-label={COPY.storyChapters}>
              <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-lime">{COPY.storyChapters}</p>
              <ChapterList activeId={active.id} />
            </nav>
          </aside>

          <div className="min-w-0 overflow-hidden pb-16 lg:pb-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: reduce ? 0 : 0.32, ease: easeOut }}
              >
                {chapter ? (
                  <StoryChapterView
                    chapter={chapter}
                    number={Number(active.number)}
                    next={
                      next
                        ? { href: `#${next.id}`, label: storyEntryCue(next), title: next.label, lead: next.lead, image: next.image }
                        : undefined
                    }
                    pager={<StoryPager previous={previous} next={next} />}
                  />
                ) : (
                  <div className="pb-4">
                    <StoryFinale />
                    <div className="mx-auto mt-10 max-w-3xl">
                      <StoryPager previous={previous} />
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </PageWidth>

      <ChapterSheet id={sheetId} open={sheetOpen} activeId={active.id} onClose={() => setSheetOpen(false)} />
    </div>
  );
}

function ChapterList({ activeId, onPick }: { activeId: string; onPick?: () => void }) {
  return (
    <ol className="mt-4 border-l border-line">
      {STORY_ENTRIES.map((entry) => {
        const current = entry.id === activeId;
        return (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              aria-current={current ? 'page' : undefined}
              onClick={onPick}
              className={cn(
                'relative flex min-h-11 gap-3 py-1.5 pl-4 text-sm leading-snug transition-colors',
                current ? 'font-semibold text-foreground' : 'text-muted hover:text-foreground',
              )}
            >
              {current ? <span className="absolute -left-px bottom-1 top-1 w-0.5 rounded-full bg-lime" aria-hidden /> : null}
              {entry.number ? (
                <span className={cn('w-6 shrink-0 text-[11px] tracking-eyebrow', current ? 'text-lime' : 'text-muted/70')}>{entry.number}</span>
              ) : null}
              <span className={cn(!entry.number && (current ? 'text-neon' : 'text-neon/80'))}>{entry.label}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

function ChapterSheet({ id, open, activeId, onClose }: { id: string; open: boolean; activeId: string; onClose: () => void }) {
  const reduce = useReducedMotion();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 md:hidden" role="presentation">
          <motion.button
            type="button"
            aria-label={COPY.storyCloseChapters}
            className="absolute inset-0 bg-black/70"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={onClose}
          />
          <motion.div
            id={id}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            initial={reduce ? false : { y: '100%' }}
            animate={{ y: 0 }}
            exit={reduce ? undefined : { y: '100%' }}
            transition={{ duration: reduce ? 0 : 0.28, ease: easeOut }}
            className="absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-3xl border border-line bg-surface px-5 pb-8 pt-4 shadow-[0_-24px_60px_rgba(0,0,0,0.45)]"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" aria-hidden />
            <div className="flex items-center justify-between gap-3">
              <h2 id={`${id}-title`} className="text-xs font-semibold uppercase tracking-eyebrow text-lime">
                {COPY.storyChapters}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex size-10 items-center justify-center rounded-full border border-line text-foreground transition hover:border-neon hover:text-neon"
                aria-label={COPY.storyCloseChapters}
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <ChapterList activeId={activeId} onPick={onClose} />
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

