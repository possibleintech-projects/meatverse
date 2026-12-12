import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SurfaceCard } from '@/components/shared/SurfaceCard';
import { COPY } from '@/constants/copy';
import { categoryPath } from '@/constants/routes';
import { formatPrice } from '@/lib/menu/format-price';
import { fromPrice } from '@/lib/menu/queries';
import { categoryAlt } from '@/lib/seo/category-seo';
import { cn } from '@/lib/utils/cn';
import type { MenuCardProps } from '@/types/components';

export function MenuCard({ category, compact = false }: MenuCardProps) {
  return (
    <SurfaceCard className="group flex h-full flex-col overflow-hidden">
      <Link href={categoryPath(category.slug)} className="block flex-1">
        <div className={cn('relative overflow-hidden', compact ? 'aspect-[4/3] md:aspect-[16/10]' : 'aspect-[16/10]')}>
          <Image
            src={category.photo}
            alt={categoryAlt(category)}
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            className="object-cover transition duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-linear-to-t from-surface via-transparent to-transparent" aria-hidden />
        </div>
        <div className={cn(compact ? 'px-3 pt-2 md:px-4' : 'px-5 pt-2')}>
          <h2 className={cn('font-display font-black uppercase italic leading-display', compact ? 'text-lg md:text-xl xl:text-2xl' : 'text-3xl')}>{category.name}</h2>
          <p className={cn('mt-2 text-sm text-muted', compact && 'hidden lg:block')}>{category.hook}</p>
          <div className={cn('flex items-center justify-between gap-2', compact ? 'mt-2 pb-3 md:mt-3' : 'mt-4')}>
            <p className={cn('font-display font-bold text-lime', compact ? 'text-base md:text-xl' : 'text-2xl')}>
              {COPY.fromPrice} {formatPrice(fromPrice(category))}
            </p>
            {compact ? (
              <span
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-lime/50 text-lime transition group-hover:bg-lime group-hover:text-background md:size-9"
                aria-hidden
              >
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </span>
            ) : null}
          </div>
        </div>
      </Link>
      {compact ? null : (
        <div className="px-5 pb-3">
          <Link
            href={categoryPath(category.slug)}
            aria-label={`${COPY.viewDetails}: ${category.name}`}
            className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-sm font-semibold uppercase tracking-button text-lime"
          >
            {COPY.viewDetails}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      )}
    </SurfaceCard>
  );
}
