import type { MetadataRoute } from 'next';
import { ROUTES, categoryPath } from '@/constants/routes';
import { SITEMAP_PRIORITY } from '@/constants/seo';
import { getPublicMenu } from '@/lib/db/menu';
import { absoluteUrl } from '@/lib/seo/url';

export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories } = await getPublicMenu();
  const lastModified = new Date();
  const page = (path: string, priority: number, changeFrequency: Entry['changeFrequency']): Entry => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency,
    priority,
  });

  return [
    page(ROUTES.home, SITEMAP_PRIORITY.home, 'weekly'),
    page(ROUTES.menu, SITEMAP_PRIORITY.menu, 'weekly'),
    ...categories.map((category) => page(categoryPath(category.slug), SITEMAP_PRIORITY.category, 'weekly')),
    page(ROUTES.combos, SITEMAP_PRIORITY.combos, 'weekly'),
    page(ROUTES.order, SITEMAP_PRIORITY.menu, 'weekly'),
    page(ROUTES.contact, SITEMAP_PRIORITY.contact, 'monthly'),
    page(ROUTES.about, SITEMAP_PRIORITY.about, 'monthly'),
    page(ROUTES.story, SITEMAP_PRIORITY.story, 'monthly'),
    page(ROUTES.franchise, SITEMAP_PRIORITY.franchise, 'monthly'),
    page(ROUTES.privacyPolicy, 0.3, 'yearly'),
    page(ROUTES.termsAndConditions, 0.3, 'yearly'),
  ];
}
