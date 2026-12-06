import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { AboutHighlights } from '@/components/about/AboutHighlights';
import { ScrollWords } from '@/components/about/ScrollWords';
import { DisplayTitle } from '@/components/motion/DisplayTitle';
import { RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { BackLink } from '@/components/shared/BackLink';
import { PageWidth } from '@/components/shared/PageWidth';
import { ASSETS } from '@/constants/assets';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { PAGE_SEO } from '@/constants/seo';
import { STORY_PROLOGUE } from '@/constants/story';
import { pageMetadata } from '@/lib/seo/page-metadata';

export const metadata = pageMetadata(PAGE_SEO.about);

const EYEBROW = 'text-xs font-semibold uppercase tracking-eyebrow text-lime';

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
              <p className="mt-3 font-display text-xl font-black uppercase italic leading-display md:text-3xl">{COPY.aboutWelcome}</p>
              <DisplayTitle
                as="h1"
                className="mt-1 text-5xl md:text-7xl lg:text-8xl"
                lines={[
                  { text: COPY.aboutTitle1, accent: false },
                  { text: COPY.aboutTitle2, accent: true },
                ]}
              />
              <p className="mt-3 text-sm font-semibold text-lime md:mt-4 md:text-base">{COPY.aboutPassion}</p>
            </RevealItem>
            <RevealItem>
              <blockquote className="mt-6 max-w-2xl border-l-2 border-neon pl-4 font-display text-2xl font-black uppercase italic leading-display md:mt-8 md:pl-6 md:text-4xl">
                &ldquo;{COPY.aboutQuote}&rdquo;
              </blockquote>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">{COPY.aboutIntro}</p>
            </RevealItem>
          </RevealGroup>
          <RevealGroup>
            <RevealItem>
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-neon/30 glow-neon">
                <Image src={ASSETS.photos.shawaya} alt="Dindigul Shawaya, Meatverse" fill priority sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-background/80 to-transparent" aria-hidden />
              </div>
            </RevealItem>
          </RevealGroup>
        </PageWidth>
      </section>

      <section className="border-t border-line py-14 md:py-24">
        <PageWidth className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
          <RevealGroup className="md:order-2">
            <RevealItem>
              <p className={EYEBROW}>{COPY.aboutOriginEyebrow}</p>
              <p className="mt-3 font-display text-3xl font-black uppercase italic leading-display md:text-5xl">{COPY.aboutOriginBody}</p>
            </RevealItem>
            <RevealItem>
              <p className={`${EYEBROW} mt-10`}>{COPY.aboutRecipesEyebrow}</p>
              <p className="mt-3 text-base leading-relaxed text-muted md:text-lg">{COPY.aboutRecipesBody}</p>
            </RevealItem>
          </RevealGroup>
          <RevealGroup className="grid grid-cols-2 gap-3 md:order-1 md:gap-5">
            <RevealItem>
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-line">
                <Image src={ASSETS.photos.infusedShawaya} alt="Infused Shawaya, Meatverse" fill sizes="(min-width: 768px) 24vw, 50vw" className="object-cover" />
              </div>
            </RevealItem>
            <RevealItem className="mt-10 md:mt-16">
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-line">
                <Image src={ASSETS.photos.friedChicken} alt="Crispy fried chicken, Meatverse" fill sizes="(min-width: 768px) 24vw, 50vw" className="object-cover" />
              </div>
            </RevealItem>
          </RevealGroup>
        </PageWidth>
      </section>

      <section className="border-t border-line py-14 md:py-24">
        <PageWidth className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr] md:gap-14">
          <div>
            <p className={EYEBROW}>{COPY.aboutStoriesEyebrow}</p>
            <ScrollWords
              text={COPY.aboutStoriesBody}
              className="mt-3 font-display text-3xl font-black uppercase italic leading-display md:text-6xl"
            />
          </div>
          <Link
            href={ROUTES.story}
            className="group relative block overflow-hidden rounded-2xl border border-lime/30 bg-surface transition duration-300 hover:border-lime/70"
          >
            <div className="relative aspect-video overflow-hidden">
              <Image src={STORY_PROLOGUE.image} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover transition duration-700 md:group-hover:scale-105" />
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
        <PageWidth>
          <AboutHighlights />
        </PageWidth>
      </section>

      <section className="border-t border-line py-14 md:py-24">
        <PageWidth>
          <RevealGroup>
            <RevealItem>
              <div className="rounded-3xl border border-lime/25 bg-surface p-6 md:grid md:grid-cols-[1fr_1.6fr] md:gap-12 md:p-12">
                <div>
                  <p className={EYEBROW}>{COPY.aboutWhyEyebrow}</p>
                  <h2 className="mt-2 font-display text-3xl font-black uppercase italic leading-display md:text-5xl">{COPY.aboutWhyTitle}</h2>
                </div>
                <p className="mt-4 text-base leading-relaxed text-muted md:mt-0 md:text-lg">{COPY.aboutWhyBody}</p>
              </div>
            </RevealItem>
          </RevealGroup>
        </PageWidth>
      </section>

      <section className="pb-20 pt-6 text-center md:pb-28">
        <PageWidth>
          <p className="mx-auto max-w-4xl font-display text-3xl font-black uppercase italic leading-display text-neon md:text-6xl">
            {COPY.aboutClosing}
          </p>
        </PageWidth>
      </section>
    </div>
  );
}
