import { CategoryGrid } from '@/components/home/CategoryGrid';
import { ClosingCta } from '@/components/home/ClosingCta';
import { CrunchGallery } from '@/components/home/CrunchGallery';
import { Hero } from '@/components/home/Hero';
import { Marquee } from '@/components/home/Marquee';
import { ShawayaLine } from '@/components/home/ShawayaLine';
import { VisitUs } from '@/components/home/VisitUs';
import { PAGE_SEO } from '@/constants/seo';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.home);

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <CrunchGallery />
      <CategoryGrid />
      <ShawayaLine />
      <VisitUs />
      <ClosingCta />
    </>
  );
}
