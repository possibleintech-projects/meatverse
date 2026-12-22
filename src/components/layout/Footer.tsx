import { FooterBrand } from '@/components/layout/FooterBrand';
import { FooterCta } from '@/components/layout/FooterCta';
import { FooterMenuLinks, FooterQuickLinks } from '@/components/layout/FooterLinks';
import { PageWidth } from '@/components/shared/PageWidth';
import { SocialLinks } from '@/components/shared/SocialLinks';
import { COPY } from '@/constants/copy';
import { FooterCredit } from '@/components/layout/FooterCredit';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import type { NavCategory } from '@/types/components';

/** Contact details live in the Visit Us section and on the Contact page, so the footer stays focused on brand, links and the event CTA. */
export function Footer({ categories }: { categories: readonly NavCategory[] }) {
  return (
    <footer className="relative bg-surface/50">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-neon to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 -top-6 h-12 bg-linear-to-b from-neon/15 to-transparent" aria-hidden />
      <PageWidth className="grid grid-cols-2 gap-x-6 gap-y-6 py-9 md:grid-cols-[1.5fr_1fr_1fr] md:grid-rows-[auto_1fr] md:gap-x-12 md:gap-y-5 md:py-12 lg:gap-x-16">
        <FooterBrand className="md:col-start-1 md:row-start-1" />
        <FooterQuickLinks className="md:col-start-2 md:row-span-2 md:row-start-1" />
        <FooterMenuLinks categories={categories} className="col-start-2 row-span-2 row-start-1 md:col-start-3" />
        <SocialLinks
          withCall
          className="col-span-2 justify-center gap-3 border-t border-line/70 pt-6 md:col-span-1 md:col-start-1 md:row-start-2 md:self-start md:justify-start md:border-t-0 md:pt-0"
        />
      </PageWidth>
      <PageWidth className="pb-6 md:pb-8">
        <FooterCta />
      </PageWidth>
      <div className="border-t border-line/80">
        <PageWidth className="flex flex-col items-center gap-2 py-4 text-center text-xs text-muted sm:flex-row sm:justify-between sm:text-left md:py-5">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <p>{COPY.copyright}</p>
            <FooterCredit />
          </div>
          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-5 sm:justify-end">
            <Link href={ROUTES.privacyPolicy} className="inline-flex min-h-11 items-center transition hover:text-neon">Privacy Policy</Link>
            <Link href={ROUTES.termsAndConditions} className="inline-flex min-h-11 items-center transition hover:text-neon">Terms &amp; Conditions</Link>
          </nav>
        </PageWidth>
      </div>
    </footer>
  );
}
