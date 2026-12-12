import { ContactCards } from '@/components/contact/ContactCards';
import { ContactForm } from '@/components/contact/ContactForm';
import { StoreMap } from '@/components/contact/StoreMap';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { SocialLinks } from '@/components/shared/SocialLinks';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { PAGE_SEO } from '@/constants/seo';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.contact);

export default function ContactPage() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-linear-to-b from-neon/12 to-transparent" aria-hidden />
      <PageWidth className="relative py-12 md:py-16 lg:py-16">
        <BackLink href={ROUTES.home} label={COPY.backHome} />
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-eyebrow text-neon">{COPY.contactEyebrow}</p>
          <DisplayTitle
            as="h1"
            lines={[
              { text: COPY.contactTitle1, accent: false },
              { text: COPY.contactTitle2, accent: true },
            ]}
          />
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted md:text-base lg:text-base">{COPY.contactBody}</p>
        </div>
        <div className="mt-10 grid items-start gap-8 md:grid-cols-2 md:gap-12 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-6">
            <ContactCards />
            <SocialLinks />
          </div>
          <ContactForm />
        </div>
        <div className="mt-12 md:mt-16 lg:mt-16">
          <StoreMap />
        </div>
      </PageWidth>
    </div>
  );
}
