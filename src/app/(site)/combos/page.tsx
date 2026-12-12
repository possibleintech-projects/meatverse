import Link from 'next/link';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { SurfaceCard } from '@/components/shared/SurfaceCard';
import { COPY } from '@/constants/copy';
import { ROUTES, categoryPath } from '@/constants/routes';
import { PAGE_SEO } from '@/constants/seo';
import { COMBOS } from '@/data/combos';
import { formatPrice } from '@/lib/menu/format-price';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.combos);

export default function CombosPage() {
  return (
    <PageWidth className="py-12 md:py-16 lg:py-16">
      <BackLink href={ROUTES.home} label={COPY.backHome} />
      <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.combosEyebrow}</p>
      <DisplayTitle as="h1" lines={[{ text: COPY.combosTitle1, accent: false }, { text: COPY.combosTitle2, accent: true }]} />
      <p className="mt-4 max-w-xl text-sm text-muted md:text-base lg:text-base">{COPY.combosBody}</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3 lg:grid-cols-3">
        {COMBOS.map((combo) => (
          <SurfaceCard key={combo.id} className="p-5">
            <Link href={`${categoryPath(combo.categorySlug)}?from=combos`} className="block min-h-11">
              <h2 className="font-display text-3xl font-black uppercase italic leading-display">{combo.name}</h2>
              <p className="mt-2 text-sm text-muted">{combo.note}</p>
              <p className="mt-4 font-display text-3xl font-bold text-lime">{formatPrice(combo.priceInr)}</p>
            </Link>
          </SurfaceCard>
        ))}
      </div>
    </PageWidth>
  );
}
