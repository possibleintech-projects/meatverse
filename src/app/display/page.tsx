import { DisplayBoard } from '@/components/display/DisplayBoard';
import { PAGE_SEO } from '@/constants/seo';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.display);

export default function DisplayPage() {
  return <DisplayBoard />;
}
