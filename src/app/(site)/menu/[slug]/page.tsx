import { notFound } from 'next/navigation';
import { CategoryView } from '@/components/menu/CategoryView';
import { JsonLd } from '@/components/seo/JsonLd';
import { categoryPath, ROUTES } from '@/constants/routes';
import { BREADCRUMB_LABEL, PAGE_SEO } from '@/constants/seo';
import { getPublicCategory, getPublicMenu } from '@/lib/db/menu';
import { getShopState } from '@/lib/db/shop';
import { breadcrumbJsonLd, categoryJsonLd } from '@/lib/seo/json-ld';
import { categoryMetadata } from '@/lib/seo/category-seo';
import { pageMetadata } from '@/lib/seo/page-metadata';

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const { categories } = await getPublicMenu();
  return categories.map((category) => ({ slug: category.slug }));
}

/** New categories added in admin render on first visit. */
export const dynamicParams = true;

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getPublicCategory(slug);
  if (!category) return pageMetadata(PAGE_SEO.menu);
  return categoryMetadata(category);
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [category, menu, shop] = await Promise.all([
    getPublicCategory(slug),
    getPublicMenu(),
    getShopState().catch(() => ({ isOpen: false })),
  ]);
  if (!category) notFound();

  const breadcrumbs = breadcrumbJsonLd([
    { name: BREADCRUMB_LABEL.home, path: ROUTES.home },
    { name: BREADCRUMB_LABEL.menu, path: ROUTES.menu },
    { name: category.name, path: categoryPath(category.slug) },
  ]);

  return (
    <>
      <JsonLd data={[categoryJsonLd(category), breadcrumbs]} />
      <CategoryView category={category} menu={menu} shop={shop} />
    </>
  );
}
