import type { ReactNode } from 'react';
import { CartBar } from '@/components/checkout/CartBar';
import { RecentOrderButton } from '@/components/checkout/RecentOrderButton';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { LoaderProvider } from '@/components/layout/LoaderProvider';
import { LogoLoader } from '@/components/layout/LogoLoader';
import { BulkOrderProvider } from '@/components/order/BulkOrderProvider';
import { COPY } from '@/constants/copy';
import { getPublicMenu } from '@/lib/db/menu';

/** Public site shell: loader, header, footer and the bulk order dialog. */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const menu = await getPublicMenu();
  const { categories } = menu;
  const navCategories = categories.map(({ slug, name, photo }) => ({ slug, name, photo }));

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-lime focus:px-4 focus:py-2 focus:text-background"
      >
        {COPY.skip}
      </a>
      <BulkOrderProvider>
        <LoaderProvider>
          <LogoLoader />
          <Header categories={navCategories} menu={menu} />
          <main id="main">{children}</main>
          <Footer categories={navCategories} />
          <CartBar />
          <RecentOrderButton />
        </LoaderProvider>
      </BulkOrderProvider>
    </>
  );
}
