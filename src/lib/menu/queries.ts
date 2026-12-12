import { MENU } from '@/data/menu';
import type { MenuCategory, MenuFilterId } from '@/types/menu';

export function fromPrice(category: MenuCategory): number {
  return Math.min(...category.items.map((item) => item.priceInr));
}

export function filterCategories(categories: readonly MenuCategory[], filter: MenuFilterId): readonly MenuCategory[] {
  if (filter === 'all') return categories;
  return categories.filter((category) => category.filter === filter);
}

/** Static seed lookup for editorial pages (Story) that render outside the DB-backed menu. */
export function getStaticCategory(slug: string): MenuCategory | undefined {
  return MENU.find((category) => category.slug === slug);
}
