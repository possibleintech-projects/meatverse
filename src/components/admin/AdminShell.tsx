'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { BarChart3, CreditCard, Flame, LayoutDashboard, LogOut, PanelLeftClose, PanelLeftOpen, UtensilsCrossed } from 'lucide-react';
import { ShopToggle } from '@/components/admin/ShopToggle';
import { ADMIN_COPY, ADMIN_NAV } from '@/constants/admin';
import { ADMIN_ROUTES } from '@/constants/routes';
import { SITE } from '@/constants/site';
import { cn } from '@/lib/utils/cn';

const ICONS = { dashboard: LayoutDashboard, flame: Flame, card: CreditCard, chart: BarChart3, menu: UtensilsCrossed } as const;
const WIDE_QUERY = '(min-width: 1024px)';

/** auto = icons only on tablets, full labels from lg; the toggle pins open/closed. */
type SidebarMode = 'auto' | 'open' | 'closed';

const SIDEBAR = {
  auto: { nav: 'md:w-14 lg:w-56', label: 'md:hidden lg:inline', link: 'md:justify-center lg:justify-start' },
  open: { nav: 'md:w-56', label: 'md:inline', link: 'md:justify-start' },
  closed: { nav: 'md:w-14', label: 'md:hidden', link: 'md:justify-center' },
} as const;

/** Bottom nav on phones; collapsible side nav from md. */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mode, setMode] = useState<SidebarMode>('auto');
  const sidebar = SIDEBAR[mode];

  const toggle = () => {
    const openNow = mode === 'open' || (mode === 'auto' && window.matchMedia(WIDE_QUERY).matches);
    setMode(openNow ? 'closed' : 'open');
  };

  return (
    <div className="min-h-dvh bg-admin-bg text-admin-ink">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-admin-line bg-admin-bg/95 px-3 backdrop-blur md:h-16 md:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={ADMIN_COPY.toggleSidebar}
            aria-expanded={mode === 'auto' ? undefined : mode === 'open'}
            className="hidden size-9 items-center justify-center rounded-lg border border-admin-line text-admin-muted transition hover:text-admin-ink md:inline-flex"
          >
            <PanelLeftClose className={cn('size-4', { auto: 'hidden lg:block', open: 'block', closed: 'hidden' }[mode])} aria-hidden />
            <PanelLeftOpen className={cn('size-4', { auto: 'lg:hidden', open: 'hidden', closed: 'block' }[mode])} aria-hidden />
          </button>
          <Link href={ADMIN_ROUTES.dashboard} className="truncate font-display text-base font-black uppercase italic md:text-xl">
            {SITE.nameUpper}
            <span className="text-neon-deep">.</span>
          </Link>
        </div>
        <div className="flex items-center gap-1.5 md:gap-2">
          <ShopToggle />
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: ADMIN_ROUTES.login })}
            className="inline-flex size-9 items-center justify-center rounded-full border border-admin-line text-admin-muted transition hover:text-neon-deep md:size-10"
          >
            <LogOut className="size-4" aria-hidden />
            <span className="sr-only">{ADMIN_COPY.signOut}</span>
          </button>
        </div>
      </header>
      <div className="md:flex">
        <nav
          aria-label={ADMIN_COPY.title}
          className={cn(
            'fixed inset-x-0 bottom-0 z-30 flex border-t border-admin-line bg-admin-bg transition-[width] md:sticky md:top-16 md:h-[calc(100dvh-4rem)] md:shrink-0 md:flex-col md:gap-1 md:border-r md:border-t-0 md:p-1.5 lg:p-2',
            sidebar.nav,
          )}
        >
          {ADMIN_NAV.map((item) => {
            const Icon = ICONS[item.icon];
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-[0.6rem] font-bold uppercase tracking-button transition md:min-h-11 md:flex-none md:flex-row md:gap-3 md:rounded-xl md:px-3 md:text-xs lg:text-sm',
                  sidebar.link,
                  active ? 'text-neon-deep md:bg-neon/10' : 'text-admin-muted hover:text-admin-ink',
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className={cn('truncate', sidebar.label)}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <main className="min-w-0 flex-1 px-2 pb-20 pt-3 md:px-3 md:pb-8 lg:px-8 lg:pt-5">{children}</main>
      </div>
    </div>
  );
}
