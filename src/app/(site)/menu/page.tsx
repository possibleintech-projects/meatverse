import { MenuExplorer } from '@/components/menu/MenuExplorer';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { JsonLd } from '@/components/seo/JsonLd';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { PAGE_SEO } from '@/constants/seo';
import { menuJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { getPublicMenu } from '@/lib/db/menu';

export const metadata = pageMetadata(PAGE_SEO.menu);

export default async function MenuPage() {
  const { categories } = await getPublicMenu();
  return (
    <PageWidth className="py-12 md:py-16 lg:py-16">
      <JsonLd data={menuJsonLd(categories)} />
      <BackLink href={ROUTES.home} label={COPY.backHome} />
      <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.menuEyebrow}</p>
      <DisplayTitle as="h1" lines={[{ text: COPY.menuTitle1, accent: false }, { text: COPY.menuTitle2, accent: true }]} />
      <div className="mt-8">
        <MenuExplorer menu={categories} />
      </div>
    </PageWidth>
  );
}
