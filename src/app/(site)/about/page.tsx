import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { ASSETS } from '@/constants/assets';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { PAGE_SEO } from '@/constants/seo';
import { CONTACT } from '@/constants/site';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.about);

const EYEBROW = 'text-xs font-semibold uppercase tracking-eyebrow text-lime';
const BODY = 'max-w-2xl text-base leading-relaxed text-muted md:text-lg';

export default function AboutPage() {
  return (
    <div className="relative isolate overflow-x-clip">
      <section className="relative py-12 md:py-20">
        <div className="pointer-events-none absolute -right-40 top-10 -z-10 size-[32rem] rounded-full bg-neon/10 blur-3xl" aria-hidden />
        <PageWidth className="grid items-center gap-10 md:grid-cols-[1.15fr_1fr] md:gap-14">
          <RevealGroup>
            <RevealItem>
              <BackLink href={ROUTES.home} label={COPY.backHome} />
              <p className={EYEBROW}>{COPY.aboutEyebrow}</p>
              <DisplayTitle
                as="h1"
                className="mt-3 text-5xl md:text-7xl lg:text-8xl"
                lines={[
                  { text: COPY.aboutTitle1, accent: false },
                  { text: COPY.aboutTitle2, accent: true },
                ]}
              />
              <p className="mt-4 font-display text-xl font-black uppercase italic leading-display text-lime md:mt-5 md:text-3xl">{COPY.aboutTagline}</p>
            </RevealItem>
            <RevealItem>
              <p className={`mt-6 ${BODY} md:mt-8`}>{COPY.aboutLead}</p>
              <p className={`mt-4 ${BODY}`}>{COPY.aboutIntro}</p>
            </RevealItem>
          </RevealGroup>
          <RevealGroup>
            <RevealItem>
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-neon/30 glow-neon">
                <Image
                  src={ASSETS.about.hero}
                  alt="A Meatverse food cart on a Dindigul street at night, with shawaya roasting in the window"
                  fill
                  priority
                  sizes="(min-width: 768px) 45vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-background/80 to-transparent" aria-hidden />
              </div>
            </RevealItem>
          </RevealGroup>
        </PageWidth>
      </section>

      <section className="border-t border-line py-14 md:py-24">
        <PageWidth>
          <RevealGroup>
            <RevealItem>
              <p className={EYEBROW}>{COPY.aboutPassionEyebrow}</p>
              <h2 className="mt-2 font-display text-3xl font-black uppercase italic leading-display md:text-5xl">{COPY.aboutPassionEyebrow}</h2>
              <p className={`mt-5 ${BODY}`}>{COPY.aboutPassionBody}</p>
            </RevealItem>
          </RevealGroup>
          <RevealGroup>
            <RevealItem>
              <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl border border-line md:mt-10">
                <Image
                  src={ASSETS.about.passion}
                  alt="A spread of Shawaya, Infused Shawaya, fried chicken, a Zinger burger and loaded chicken"
                  fill
                  sizes="(min-width: 1280px) 1200px, 100vw"
                  className="object-cover"
                />
              </div>
            </RevealItem>
          </RevealGroup>
        </PageWidth>
      </section>

      <section className="border-t border-line py-14 md:py-24">
        <PageWidth className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr] md:gap-14">
          <RevealGroup>
            <RevealItem>
              <p className={EYEBROW}>{COPY.aboutDifferenceEyebrow}</p>
              <h2 className="mt-2 font-display text-3xl font-black uppercase italic leading-display md:text-5xl">{COPY.aboutDifferenceEyebrow}</h2>
              <p className={`mt-5 ${BODY}`}>{COPY.aboutDifferenceBody1}</p>
              <p className={`mt-4 ${BODY}`}>{COPY.aboutDifferenceBody2}</p>
            </RevealItem>
          </RevealGroup>
          <Link
            href={ROUTES.story}
            className="group relative block overflow-hidden rounded-2xl border border-lime/30 bg-surface transition duration-300 hover:border-lime/70"
          >
            <div className="relative aspect-video overflow-hidden">
              <Image
                src={ASSETS.about.difference}
                alt="An open storybook under a starry sky, with Zarak standing on an illustrated food universe"
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover transition duration-700 md:group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-surface via-surface/20 to-transparent" aria-hidden />
            </div>
            <div className="flex items-center justify-between gap-4 p-5 md:p-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-lime">{COPY.storyEyebrow}</p>
                <p className="mt-1 font-display text-2xl font-black uppercase italic leading-display md:text-3xl">{COPY.readStory}</p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-lime text-background transition group-hover:translate-x-1">
                <ChevronRight className="size-5" aria-hidden />
              </span>
            </div>
          </Link>
        </PageWidth>
      </section>

      <section className="border-t border-line py-14 md:py-24">
        <PageWidth className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
          <RevealGroup>
            <RevealItem>
              <p className={EYEBROW}>{COPY.aboutCustomersEyebrow}</p>
              <h2 className="mt-2 font-display text-3xl font-black uppercase italic leading-display md:text-5xl">{COPY.aboutCustomersEyebrow}</h2>
              <p className={`mt-5 ${BODY}`}>{COPY.aboutCustomersBody1}</p>
              <p className={`mt-4 ${BODY}`}>{COPY.aboutCustomersBody2}</p>
              <a
                href={CONTACT.addressHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold uppercase tracking-button text-crumb transition hover:text-foreground"
              >
                {COPY.aboutReviewsLink}
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </RevealItem>
          </RevealGroup>
          <RevealGroup>
            <RevealItem>
              <div className="relative aspect-video overflow-hidden rounded-3xl border border-line">
                <Image
                  src={ASSETS.about.customers}
                  alt="Adult customers sharing shawaya, fried chicken and a Zinger burger at a Dindigul food cart at night"
                  fill
                  sizes="(min-width: 768px) 45vw, 100vw"
                  className="object-cover"
                />
              </div>
            </RevealItem>
          </RevealGroup>
        </PageWidth>
      </section>

      <section className="border-t border-line py-14 md:py-24">
        <PageWidth>
          <RevealGroup className="grid gap-4 md:grid-cols-2 md:gap-6">
            <RevealItem>
              <article className="h-full rounded-3xl border border-lime/25 bg-surface p-6 md:p-8">
                <p className={EYEBROW}>{COPY.aboutMissionEyebrow}</p>
                <h2 className="mt-2 font-display text-3xl font-black uppercase italic leading-display md:text-4xl">{COPY.aboutMissionEyebrow}</h2>
                <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">{COPY.aboutMissionBody}</p>
              </article>
            </RevealItem>
            <RevealItem>
              <article className="h-full rounded-3xl border border-neon/25 bg-surface p-6 md:p-8">
                <p className={EYEBROW}>{COPY.aboutVisionEyebrow}</p>
                <h2 className="mt-2 font-display text-3xl font-black uppercase italic leading-display text-neon md:text-4xl">{COPY.aboutVisionEyebrow}</h2>
                <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">{COPY.aboutVisionBody}</p>
              </article>
            </RevealItem>
          </RevealGroup>
        </PageWidth>
      </section>

      <section className="pb-20 pt-6 text-center md:pb-28">
        <PageWidth>
          <div className="relative mx-auto mb-10 aspect-[16/9] max-w-4xl overflow-hidden rounded-3xl border border-line">
            <Image
              src={ASSETS.about.closing}
              alt="Shawaya, naan and a Zinger burger on a cart counter at night"
              fill
              sizes="(min-width: 768px) 896px, 100vw"
              className="object-cover"
            />
          </div>
          <p className="mx-auto max-w-4xl font-display text-3xl font-black uppercase italic leading-display text-neon md:text-6xl">{COPY.aboutClosing}</p>
          <p className="mt-4 font-display text-xl font-black uppercase italic leading-display text-foreground md:mt-6 md:text-3xl">{COPY.aboutClosingTag}</p>
        </PageWidth>
      </section>
    </div>
  );
}
