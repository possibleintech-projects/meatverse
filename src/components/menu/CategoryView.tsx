import Image from 'next/image';
import { Suspense } from 'react';
import { CategoryBack } from '@/components/menu/CategoryBack';
import { PosterLightbox } from '@/components/menu/PosterLightbox';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { OrderablePriceList } from '@/components/menu/OrderablePriceList';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { SITE } from '@/constants/site';
import { cn } from '@/lib/utils/cn';
import type { ShopState } from '@/types/checkout';
import type { MenuCategory, PublicMenu } from '@/types/menu';

type CategoryViewProps = {
  category: MenuCategory;
  menu: PublicMenu;
  shop: ShopState;
};

export function CategoryView({ category, menu, shop }: CategoryViewProps) {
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
          {category.dishImage || category.menuImage ? (
            <div className="mt-4 flex flex-wrap gap-4">
              {category.dishImage ? <PosterLightbox src={category.dishImage} alt={storyAlt} label={COPY.viewStory} /> : null}
              {category.menuImage ? <PosterLightbox src={category.menuImage} alt={boardAlt} label={COPY.viewMenu} /> : null}
            </div>
          ) : null}
        </div>
        <div className={cn(category.foodLeads ? 'order-2 md:order-1 lg:order-1' : 'order-2')}>
          <OrderablePriceList category={category} initialMenu={menu} initialShop={shop} />
          <p className="mt-6 text-sm font-semibold uppercase tracking-eyebrow text-lime">{SITE.halal}</p>
        </div>
      </div>
    </PageWidth>
  );
}
