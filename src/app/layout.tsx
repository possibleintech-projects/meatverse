import type { Metadata, Viewport } from 'next';
import { preconnect } from 'react-dom';
import { Barlow_Condensed, Inter } from 'next/font/google';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { LoaderProvider } from '@/components/layout/LoaderProvider';
import { LogoLoader } from '@/components/layout/LogoLoader';
import { BulkOrderProvider } from '@/components/order/BulkOrderProvider';
import { GoogleAnalytics } from '@/components/seo/GoogleAnalytics';
import { JsonLd } from '@/components/seo/JsonLd';
import { ASSETS } from '@/constants/assets';
import { COPY } from '@/constants/copy';
import { LOADER_DURATION_MS, LOADER_FADE_MS } from '@/constants/loader';
import { PAGE_SEO, SEO_IMAGE, SEO_KEYWORDS, SEO_LOCALE, SITE_URL, THEME_COLOR } from '@/constants/seo';
import { SITE } from '@/constants/site';
import { restaurantJsonLd } from '@/lib/seo/json-ld';
import { MEDIA_ORIGIN } from '@/lib/media/url';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const display = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['700', '900'],
  style: ['normal', 'italic'],
  variable: '--font-barlow',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: PAGE_SEO.home.title,
    template: `%s · ${SITE.name}`,
  },
  description: PAGE_SEO.home.description,
  applicationName: SITE.name,
  keywords: [...SEO_KEYWORDS],
  category: 'food',
  icons: {
    icon: [{ url: ASSETS.brand.icon, type: 'image/png', sizes: '256x256' }],
    apple: ASSETS.brand.icon,
  },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: SEO_LOCALE,
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    images: [{ url: SEO_IMAGE, alt: PAGE_SEO.home.title }],
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    images: [SEO_IMAGE],
  },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (MEDIA_ORIGIN) preconnect(MEDIA_ORIGIN);

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${display.variable}`}
      style={{ '--loader-hold': `${LOADER_DURATION_MS}ms`, '--loader-fade': `${LOADER_FADE_MS}ms` } as React.CSSProperties}
      suppressHydrationWarning
    >
      <body className="bg-background font-sans text-foreground antialiased">
        <GoogleAnalytics />
        <JsonLd data={restaurantJsonLd()} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-lime focus:px-4 focus:py-2 focus:text-background"
        >
          {COPY.skip}
        </a>
        <BulkOrderProvider>
          <LoaderProvider>
            <LogoLoader />
            <Header />
            <main id="main">{children}</main>
            <Footer />
          </LoaderProvider>
        </BulkOrderProvider>
      </body>
    </html>
  );
}
