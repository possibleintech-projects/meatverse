'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Banknote, BarChart3, ChevronsLeft, ChevronsRight, CreditCard, ExternalLink, Flame, LayoutDashboard, LogOut, MonitorPlay, Users, UtensilsCrossed } from 'lucide-react';
import { AdminLogo } from '@/components/admin/AdminLogo';
import { NewOrderWatcher } from '@/components/admin/NewOrderWatcher';
// Shop open/close is hidden while only manual (cash) orders are taken. Uncomment this and <ShopToggle /> below to bring it back.
// import { ShopToggle } from '@/components/admin/ShopToggle';
import { usePaymentRecheck } from '@/hooks/usePaymentRecheck';
import { ADMIN_COPY, ADMIN_NAV } from '@/constants/admin';
import { ADMIN_ROUTES, ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils/cn';

const ICONS = { dashboard: LayoutDashboard, flame: Flame, cash: Banknote, people: Users, card: CreditCard, chart: BarChart3, menu: UtensilsCrossed } as const;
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
  usePaymentRecheck({ auto: true });
  const sidebar = SIDEBAR[mode];

  const toggle = () => {
    const openNow = mode === 'open' || (mode === 'auto' && window.matchMedia(WIDE_QUERY).matches);
    setMode(openNow ? 'closed' : 'open');
  };

  return (
    <div className="min-h-dvh bg-admin-canvas text-admin-ink md:flex">
      <nav
        aria-label={ADMIN_COPY.title}
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 flex flex-col border-t border-admin-line bg-admin-bg shadow-[0_-1px_8px_rgba(0,0,0,0.04)] transition-[width] md:sticky md:top-0 md:z-40 md:h-dvh md:shrink-0 md:border-r md:border-t-0 md:shadow-none',
          sidebar.nav,
        )}
      >
        <div className={cn('relative hidden h-16 shrink-0 items-center border-b border-admin-line px-3 md:flex', sidebar.link)}>
          <Link href={ADMIN_ROUTES.dashboard} className="min-w-0">
            <AdminLogo wordmarkClassName={sidebar.label} />
          </Link>
          <button
            type="button"
            onClick={toggle}
            aria-label={ADMIN_COPY.toggleSidebar}
            aria-expanded={mode === 'auto' ? undefined : mode === 'open'}
            title={ADMIN_COPY.toggleSidebar}
            className="group absolute -right-5 top-1/2 flex h-10 w-5 -translate-y-1/2 items-center justify-center rounded-r-xl border border-l-0 border-admin-line bg-admin-bg text-admin-muted shadow-[2px_0_6px_rgba(0,0,0,0.05)] transition hover:border-neon-deep hover:bg-neon-deep hover:text-white"
          >
            <ChevronsLeft className={cn('size-4 transition group-hover:-translate-x-px', { auto: 'hidden lg:block', open: 'block', closed: 'hidden' }[mode])} aria-hidden />
            <ChevronsRight className={cn('size-4 transition group-hover:translate-x-px', { auto: 'lg:hidden', open: 'hidden', closed: 'block' }[mode])} aria-hidden />
          </button>
        </div>
        <div className="flex flex-1 md:min-h-0 md:flex-col md:gap-1 md:p-1.5 lg:p-2">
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
                  'relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-[0.65rem] font-semibold transition md:min-h-11 md:flex-none md:flex-row md:gap-3 md:rounded-xl md:px-3 md:text-sm',
                  sidebar.link,
                  active
                    ? 'text-neon-deep md:bg-admin-red-soft md:before:absolute md:before:inset-y-2 md:before:left-0 md:before:w-1 md:before:rounded-r md:before:bg-neon-deep'
                    : 'text-admin-muted hover:bg-admin-soft hover:text-admin-ink',
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className={cn('truncate', sidebar.label)}>{item.label}</span>
              </Link>
            );
          })}
          <div className="mt-auto hidden space-y-1 border-t border-admin-line pt-2 md:block">
            {[
              { href: ROUTES.home, label: ADMIN_COPY.viewSite, icon: ExternalLink },
              { href: ROUTES.display, label: ADMIN_COPY.viewBoard, icon: MonitorPlay },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                title={link.label}
                className={cn(
                  'flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium text-admin-muted transition hover:bg-admin-soft hover:text-admin-ink',
                  sidebar.link,
                )}
              >
                <link.icon className="size-4 shrink-0" aria-hidden />
                <span className={cn('truncate', sidebar.label)}>{link.label}</span>
              </a>
            ))}
          </div>
        </div>
      </nav>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-admin-line bg-admin-bg/95 px-3 backdrop-blur md:h-16 md:justify-end md:px-5">
          <Link href={ADMIN_ROUTES.dashboard} className="min-w-0 md:hidden">
            <AdminLogo />
          </Link>
          <div className="flex items-center gap-1.5 md:gap-2">
            {/* <ShopToggle /> */}
            <NewOrderWatcher />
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
        <main className="px-2 pb-20 pt-4 md:px-4 md:pb-10 lg:px-8 lg:pt-6">
          <div className="mx-auto max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
