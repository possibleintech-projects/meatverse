import type { Metadata } from 'next';
import { CATEGORY_KEYWORD, CITY } from '@/constants/seo';
import { SITE } from '@/constants/site';
import { categoryPath } from '@/constants/routes';
import { formatPrice } from '@/lib/menu/format-price';
import { fromPrice } from '@/lib/menu/queries';
import { pageMetadata } from '@/lib/seo/page-metadata';
import type { MenuCategory } from '@/types/menu';

function categoryKeyword(category: MenuCategory): string {
  return CATEGORY_KEYWORD[category.slug] ?? category.name;
}

/** Descriptive image alt text that names the dish, what it is and the city. */
export function categoryAlt(category: MenuCategory): string {
  return `${category.name}, ${categoryKeyword(category).toLowerCase()} in ${CITY} at ${SITE.name}`;
}

export function categoryMetadata(category: MenuCategory): Metadata {
  const keyword = categoryKeyword(category);
  const lead = keyword.toLowerCase().includes(category.name.toLowerCase()) ? keyword : `${category.name}: ${keyword}`;

  return pageMetadata({
    title: `${lead} in ${CITY} | ${SITE.name}`,
    description: `${category.hook} Order ${keyword.toLowerCase()} in ${CITY} from ${formatPrice(fromPrice(category))}. Halal, made fresh at ${SITE.name} on Palani Road.`,
    path: categoryPath(category.slug),
    image: category.photo,
  });
}
