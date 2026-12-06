import { ScrollProgress } from '@/components/motion/ScrollProgress';
import { StoryCast } from '@/components/story/StoryCast';
import { StoryChapterView } from '@/components/story/StoryChapterView';
import { StoryFinale } from '@/components/story/StoryFinale';
import { StoryHero } from '@/components/story/StoryHero';
import { PAGE_SEO } from '@/constants/seo';
import { STORY_CHAPTERS } from '@/constants/story';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.story);

export default function StoryPage() {
  return (
    <div className="relative isolate overflow-x-clip">
      <ScrollProgress />
      <StoryHero />
      <StoryCast />
      {STORY_CHAPTERS.map((chapter, index) => (
        <StoryChapterView key={chapter.id} chapter={chapter} number={index + 1} reverse={index % 2 === 1} />
      ))}
      <StoryFinale />
    </div>
  );
}
