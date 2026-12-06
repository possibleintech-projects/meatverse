import type { StoryChapter } from '@/constants/story';

const WORDS_PER_MINUTE = 200;

/** Whole minutes to read a chapter's text, never less than one. */
export function chapterReadingMinutes(chapter: StoryChapter): number {
  const text = [chapter.title, chapter.lead ?? '', ...chapter.lines.map((line) => line.text)].join(' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
