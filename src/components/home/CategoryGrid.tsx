import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { PageWidth } from '@/components/shared/PageWidth';
import { COPY } from '@/constants/copy';
import { categoryPath } from '@/constants/routes';
import { getPublicMenu } from '@/lib/db/menu';
import { formatPrice } from '@/lib/menu/format-price';
import { fromPrice } from '@/lib/menu/queries';
import { categoryAlt } from '@/lib/seo/category-seo';

export async function CategoryGrid() {
  const { categories } = await getPublicMenu();
  return (
    <section className="relative border-t border-line py-12 md:py-24 lg:py-24">
      <PageWidth>
        <RevealGroup>
          <RevealItem>
            <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.categoriesEyebrow}</p>
            <DisplayTitle lines={[{ text: COPY.categoriesTitle1, accent: false }, { text: COPY.categoriesTitle2, accent: true }]} />
          </RevealItem>
        </RevealGroup>
        <RevealGroup className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-3">
          {categories.map((category) => (
            <RevealItem key={category.slug}>
              <Link
                href={categoryPath(category.slug)}
                className="group block h-full overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-neon/60 hover:glow-neon"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={category.photo}
                    alt={categoryAlt(category)}
                    fill
                    sizes="(min-width: 1024px) 30vw, 50vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-surface via-transparent to-transparent" aria-hidden />
                  <span className="absolute right-2 top-2 rounded-full bg-background/80 px-2 py-1 text-[10px] font-bold uppercase tracking-button backdrop-blur md:right-3 md:top-3 md:px-3 md:text-xs">
                    {COPY.fromPrice} <span className="text-neon">{formatPrice(fromPrice(category))}</span>
                  </span>
                </div>
                <div className="p-3 pt-2 md:p-5">
                  <h3 className="font-display text-lg font-black uppercase italic leading-display md:text-3xl">{category.name}</h3>
                  <p className="mt-2 hidden text-sm text-muted md:block">{category.hook}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-button text-neon md:mt-4 md:text-sm">
                    {COPY.viewMenu}
                    <ChevronRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </PageWidth>
    </section>
  );
}
