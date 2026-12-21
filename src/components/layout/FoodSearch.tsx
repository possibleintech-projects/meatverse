'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { useLiveMenu } from '@/hooks/useLiveMenu';
import { categoryPath } from '@/constants/routes';
import type { PublicMenu } from '@/types/menu';

export function FoodSearch({ initialMenu }: { initialMenu: PublicMenu }) {
  const { data } = useLiveMenu(initialMenu);
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const matches = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return [];
    return (data?.categories ?? []).flatMap((category) =>
      category.items.filter((item) => item.name.toLocaleLowerCase().includes(term)).map((item) => ({ item, category })),
    ).slice(0, 6);
  }, [data, query]);
  const active = query.trim().length > 0;
  const field = <div className="relative w-full">
    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
    <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search food items..." aria-label="Search food items" className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-10 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-neon" />
    {query && <button type="button" onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label="Clear search"><X className="size-4" /></button>}
    {active && <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-2xl border border-line bg-background shadow-xl">
      {matches.length ? matches.map(({ item, category }) => <Link key={`${category.slug}-${item.id}`} href={categoryPath(category.slug)} onClick={() => { setQuery(''); setMobileOpen(false); }} className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 last:border-0 hover:bg-surface"><span className="min-w-0"><span className="block truncate text-sm font-semibold">{item.name}</span><span className="block text-xs text-muted">{category.name}</span></span><span className="shrink-0 text-sm font-bold text-neon">₹{item.priceInr}</span></Link>) : <p className="px-4 py-3 text-sm text-muted">No food items found.</p>}
    </div>}
  </div>;
  return <>
    <div className="relative hidden w-44 md:block lg:w-56 xl:w-64">{field}</div>
    <button type="button" aria-label="Search food items" aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)} className="inline-flex size-10 items-center justify-center rounded-full text-foreground hover:bg-surface md:hidden"><Search className="size-5" aria-hidden /></button>
    {mobileOpen && <div className="absolute inset-x-0 top-full border-b border-line bg-background p-3 shadow-lg md:hidden">{field}</div>}
  </>;
}
