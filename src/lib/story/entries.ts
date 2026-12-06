import { COPY } from '@/constants/copy';
import { STORY_CHAPTERS, STORY_FINALE } from '@/constants/story';
import { chapterReadingMinutes } from '@/lib/story/reading-time';

export type StoryEntryKind = 'chapter' | 'finale';

export type StoryEntry = {
  id: string;
  kind: StoryEntryKind;
  number: string | null;
  label: string;
  title: string;
  minutes?: number;
  image: string;
  lead?: string;
};

/** Chapters 01–06, then the finale, in reading order. */
export const STORY_ENTRIES: readonly StoryEntry[] = [
  ...STORY_CHAPTERS.map((chapter, index) => ({
    id: chapter.id,
    kind: 'chapter' as const,
    number: String(index + 1).padStart(2, '0'),
    label: chapter.label,
    title: chapter.title,
    minutes: chapterReadingMinutes(chapter),
    image: chapter.image,
    lead: chapter.lead,
  })),
  {
    id: 'finale',
    kind: 'finale' as const,
    number: null,
    label: STORY_FINALE.label,
    title: STORY_FINALE.title,
    image: STORY_FINALE.image,
  },
];

export const STORY_FIRST_ID = STORY_ENTRIES[0].id;

export function isStoryEntryId(id: string): boolean {
  return STORY_ENTRIES.some((entry) => entry.id === id);
}

export function storyEntryIndex(id: string): number {
  return STORY_ENTRIES.findIndex((entry) => entry.id === id);
}

export function storyHashId(): string | null {
  if (typeof window === 'undefined') return null;
  const id = window.location.hash.replace(/^#/, '');
  return id && isStoryEntryId(id) ? id : null;
}

/** Label such as "Chapter 02" or "Finale", used on the pager and Up next card. */
export function storyEntryCue(entry: StoryEntry): string {
  return entry.number ? `${COPY.storyChapter} ${entry.number}` : entry.label;
}
