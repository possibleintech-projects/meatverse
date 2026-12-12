import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { OrderButton } from '@/components/shared/OrderButton';
import { COPY } from '@/constants/copy';
import { ROUTES, categoryPath } from '@/constants/routes';
import type { StoryDish } from '@/constants/story';
import { formatPrice } from '@/lib/menu/format-price';
import { fromPrice, getStaticCategory } from '@/lib/menu/queries';
import { cn } from '@/lib/utils/cn';

/** "Dishes in this chapter": the real menu photos, starting prices and links for the dishes a chapter features. */
export function StoryDishCard({ dishes, chapterId }: { dishes: readonly StoryDish[]; chapterId: string }) {
  const items = dishes.flatMap((dish) => {
    const category = getStaticCategory(dish.slug);
    return category ? [{ category, label: dish.label ?? category.name }] : [];
  });
  if (items.length === 0) return null;
  const single = items.length === 1;

  return (
    <section aria-labelledby={`${chapterId}-dishes`} className="rounded-3xl border border-line bg-surface p-4 md:p-6">
      <h3 id={`${chapterId}-dishes`} className="text-[11px] font-semibold uppercase tracking-eyebrow text-crumb">
        {COPY.storyDishes}
      </h3>
      <div className={cn('mt-4 grid gap-4', !single && 'sm:grid-cols-2')}>
        {items.map(({ category, label }) => (
          <article key={category.slug} className={cn('overflow-hidden rounded-2xl border border-line bg-background', single && 'sm:grid sm:grid-cols-2')}>
            <div className="relative aspect-[4/3] bg-surface-raised">
              <Image src={category.photo} alt={`${label}, Meatverse`} fill sizes="(min-width: 640px) 360px, 100vw" className="object-cover" />
            </div>
            <div className={cn('p-4', single && 'flex flex-col justify-center md:p-6')}>
              <h4 className="font-display text-xl font-black uppercase italic leading-display md:text-2xl">{label}</h4>
              <p className="mt-1 text-sm text-muted">{category.hook}</p>
              <p className="mt-2 text-sm font-semibold text-lime">
                {COPY.fromPrice} {formatPrice(fromPrice(category))}
              </p>
              <Link
                href={categoryPath(category.slug)}
                className="mt-3 inline-flex min-h-10 items-center gap-1 text-xs font-bold uppercase tracking-button text-crumb transition hover:text-foreground"
              >
                {COPY.storyViewOnMenu}
                <ChevronRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <OrderButton withChevron />
        <Link href={ROUTES.menu} className="text-sm font-semibold text-muted underline-offset-4 transition hover:text-foreground hover:underline">
          {COPY.browseMenu}
        </Link>
      </div>
    </section>
  );
}
