import Link from 'next/link';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { PAGE_SEO } from '@/constants/seo';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.register);

export default function RegisterPage() {
  return (
    <PageWidth className="py-12 md:py-24 lg:py-24">
      <BackLink href={ROUTES.home} label={COPY.backHome} />
      <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.registerEyebrow}</p>
      <DisplayTitle as="h1" lines={[{ text: COPY.registerTitle1, accent: false }, { text: COPY.registerTitle2, accent: true }]} />
      <p className="mt-4 max-w-xl text-sm text-muted md:text-base lg:text-base">{COPY.registerBody}</p>
      <Link
        href={ROUTES.menu}
        className="mt-8 inline-flex min-h-11 items-center rounded-full border border-lime px-5 text-sm font-bold uppercase tracking-button text-lime"
      >
        {COPY.browseMenu}
      </Link>
    </PageWidth>
  );
}
