import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { Suspense } from 'react';
import { CategoryBack } from '@/components/menu/CategoryBack';
import { PosterLightbox } from '@/components/menu/PosterLightbox';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { PriceList } from '@/components/menu/PriceList';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { COPY } from '@/constants/copy';
import { ROUTES, orderSectionPath } from '@/constants/routes';
import { SITE } from '@/constants/site';
import { cn } from '@/lib/utils/cn';
import type { MenuCategory } from '@/types/menu';

type CategoryViewProps = {
  category: MenuCategory;
};

export function CategoryView({ category }: CategoryViewProps) {
  const storyAlt = `${category.name}, Meatverse`;
  const boardAlt = `${category.name} menu board, Meatverse`;

  return (
    <PageWidth className="py-12 md:py-16 lg:py-16">
      <Suspense fallback={<BackLink href={ROUTES.menu} label={COPY.backToMenu} />}>
        <CategoryBack />
      </Suspense>
      <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.menuEyebrow}</p>
      <DisplayTitle as="h1" lines={category.titleLines} />
      <p className="mt-4 max-w-xl text-sm text-muted md:text-base lg:text-base">{category.hook}</p>
      <div className="mt-10 grid items-start gap-8 md:grid-cols-2 lg:grid-cols-2">
        <div className={cn(category.foodLeads ? 'order-1 md:order-2 lg:order-2' : 'order-1')}>
          <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-neon/30 glow-neon">
            <Image
              src={category.photo}
              alt={storyAlt}
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-4">
            <PosterLightbox src={category.dishImage} alt={storyAlt} label={COPY.viewStory} />
            <PosterLightbox src={category.menuImage} alt={boardAlt} label={COPY.viewMenu} />
          </div>
        </div>
        <div className={cn(category.foodLeads ? 'order-2 md:order-1 lg:order-1' : 'order-2')}>
          <PriceList items={category.items} addons={category.addons} />
          <Link
            href={orderSectionPath(category.slug)}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-neon-deep px-6 text-sm font-bold uppercase tracking-button text-foreground glow-neon transition hover:-translate-y-0.5 hover:bg-neon"
          >
            <ShoppingBag className="size-4" aria-hidden />
            {CHECKOUT_COPY.orderPayLabel}
          </Link>
          <p className="mt-6 text-sm font-semibold uppercase tracking-eyebrow text-lime">{SITE.halal}</p>
        </div>
      </div>
    </PageWidth>
  );
}
