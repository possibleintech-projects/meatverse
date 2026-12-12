import { ScrollProgress } from '@/components/motion/ScrollProgress';
import { StoryCast } from '@/components/story/StoryCast';
import { StoryHero } from '@/components/story/StoryHero';
import { StoryReader } from '@/components/story/StoryReader';
import { PAGE_SEO } from '@/constants/seo';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.story);

export default function StoryPage() {
  return (
    <div className="relative isolate">
      <ScrollProgress />
      <div className="overflow-x-clip">
        <StoryHero />
        <StoryCast />
      </div>
      <StoryReader />
    </div>
  );
}
