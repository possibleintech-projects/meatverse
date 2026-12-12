'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { MenuDropdown } from '@/components/layout/MenuDropdown';
import { MobileNav } from '@/components/layout/MobileNav';
import { PageWidth } from '@/components/shared/PageWidth';
import { OrderButton } from '@/components/shared/OrderButton';
import { OrderPayLink } from '@/components/shared/OrderPayLink';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { COPY } from '@/constants/copy';
import { NAV_LINKS } from '@/constants/nav';
import { ROUTES } from '@/constants/routes';
import { isActive } from '@/lib/nav/is-active';
import { cn } from '@/lib/utils/cn';
import type { NavCategory } from '@/types/components';

export function Header({ categories }: { categories: readonly NavCategory[] }) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-background/95 md:bg-background/85 md:backdrop-blur-md">
        <PageWidth className="flex h-18 items-center justify-between gap-2 sm:gap-3">
          <Logo />
          <nav className="ml-auto hidden md:block" aria-label={COPY.primaryNav}>
            <ul className="flex items-center gap-2 lg:gap-5 xl:gap-8">
              {NAV_LINKS.map((link) => {
                const active = isActive(pathname, link.href);
                if (link.href === ROUTES.menu) {
                  return (
                    <li key={link.href}>
                      <MenuDropdown href={link.href} label={link.label} active={active} categories={categories} />
                    </li>
                  );
                }
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative inline-flex min-h-11 items-center whitespace-nowrap text-xs font-medium transition lg:text-sm',
                        active ? 'text-neon' : 'text-foreground hover:text-neon',
                      )}
                    >
                      {link.label}
                      {active ? <span className="absolute inset-x-0 bottom-1.5 h-0.5 rounded-full bg-neon glow-neon" /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4 md:ml-2 lg:ml-2">
            <span className="hidden h-6 w-px bg-line md:block" aria-hidden />
            <OrderButton variant="outline" label={CHECKOUT_COPY.bulkLabel} className="hidden min-h-11 px-5 text-sm lg:inline-flex" />
            <OrderPayLink showCount className="min-h-10 px-3 text-[0.625rem] sm:min-h-11 sm:px-5 sm:text-sm" />
            <button
              type="button"
              className="inline-flex size-10 shrink-0 items-center justify-center sm:size-11 md:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpenPath(pathname)}
            >
              <Menu className="size-5" aria-hidden />
              <span className="sr-only">{COPY.openMenu}</span>
            </button>
          </div>
        </PageWidth>
      </header>
      <MobileNav open={open} pathname={pathname} onClose={() => setOpenPath(null)} />
    </>
  );
}
