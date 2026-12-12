'use client';

import { useState } from 'react';
import posthog from 'posthog-js';
import { MenuCard } from '@/components/menu/MenuCard';
import { MENU_FILTERS, COPY } from '@/constants/copy';
import { filterCategories } from '@/lib/menu/queries';
import { cn } from '@/lib/utils/cn';
import { useLiveMenu } from '@/hooks/useLiveMenu';
import type { MenuFilterId, PublicMenu } from '@/types/menu';

/** Desktop columns follow the card count, capped at four per row. */
function desktopColumns(count: number) {
  if (count >= 4) return 'md:grid-cols-4';
  if (count === 3) return 'md:grid-cols-3';
  return undefined;
}

export function MenuExplorer({ initialMenu }: { initialMenu: PublicMenu }) {
  const [filter, setFilter] = useState<MenuFilterId>('all');
  const { data: menu } = useLiveMenu(initialMenu);
  const categories = filterCategories(menu?.categories ?? initialMenu.categories, filter);
  const multi = categories.length > 1;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="toolbar" aria-label={COPY.menuFilters}>
        {MENU_FILTERS.map((item) => {
          const selected = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              className={cn(
                'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium',
                selected ? 'border-lime text-lime' : 'border-line text-muted hover:text-foreground',
              )}
              onClick={() => {
                if (item.id !== filter) {
                  posthog.capture('menu_filter_selected', { menu_filter: item.id });
                  setFilter(item.id);
                }
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div className={cn('mt-8 grid gap-3 md:gap-4', multi ? 'grid-cols-2' : 'grid-cols-1', 'md:grid-cols-2', desktopColumns(categories.length))}>
        {categories.map((category) => (
          <MenuCard key={category.slug} category={category} compact={multi} />
        ))}
      </div>
    </div>
  );
}
