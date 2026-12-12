'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { BarChart3, CreditCard, Flame, LogOut, UtensilsCrossed } from 'lucide-react';
import { ShopToggle } from '@/components/admin/ShopToggle';
import { ADMIN_COPY, ADMIN_NAV } from '@/constants/admin';
import { ADMIN_ROUTES } from '@/constants/routes';
import { SITE } from '@/constants/site';
import { cn } from '@/lib/utils/cn';

const ICONS = { flame: Flame, card: CreditCard, chart: BarChart3, menu: UtensilsCrossed } as const;

/** Mobile/tablet-first admin frame: top bar with shop toggle, bottom nav on phones, side nav from md. */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const nav = ADMIN_NAV.map((item) => {
    const Icon = ICONS[item.icon];
    const active = pathname.startsWith(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[0.7rem] font-bold uppercase tracking-button transition md:flex-none md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-4 md:text-sm',
          active ? 'text-neon-deep md:bg-neon/10' : 'text-admin-muted hover:text-admin-ink',
        )}
      >
        <Icon className="size-5" aria-hidden />
        {item.label}
      </Link>
    );
  });

  return (
    <div className="min-h-dvh bg-admin-bg text-admin-ink">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-admin-line bg-admin-bg/95 px-4 py-3 backdrop-blur md:px-6">
        <Link href={ADMIN_ROUTES.orders} className="font-display text-xl font-black uppercase italic">
          {SITE.nameUpper}
          <span className="text-neon-deep">.</span>
        </Link>
        <div className="flex items-center gap-2">
          <ShopToggle />
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: ADMIN_ROUTES.login })}
            className="inline-flex size-11 items-center justify-center rounded-full border border-admin-line text-admin-muted transition hover:text-neon-deep"
          >
            <LogOut className="size-4" aria-hidden />
            <span className="sr-only">{ADMIN_COPY.signOut}</span>
          </button>
        </div>
      </header>
      <div className="md:flex">
        <nav aria-label={ADMIN_COPY.title} className="fixed inset-x-0 bottom-0 z-30 flex border-t border-admin-line bg-admin-bg md:sticky md:top-17 md:h-[calc(100dvh-4.25rem)] md:w-56 md:flex-col md:gap-1 md:border-r md:border-t-0 md:p-3">
          {nav}
        </nav>
        <main className="min-w-0 flex-1 px-4 pb-24 pt-5 md:px-6 md:pb-8">{children}</main>
      </div>
    </div>
  );
}
