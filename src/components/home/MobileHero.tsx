import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { HeroStage } from '@/components/home/HeroStage';
import { OrderButton } from '@/components/shared/OrderButton';
import { ASSETS } from '@/constants/assets';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { SITE } from '@/constants/site';

/** Entrance timing as CSS variables. The hero is plain HTML and animates in with CSS, so it never waits for hydration. */
function rise(y: number, duration: number, delay: number): CSSProperties {
  return { '--rise-y': `${y}px`, '--rise-dur': `${duration}s`, '--rise-delay': `${delay}s` } as CSSProperties;
}

/** Phone-only home hero. Hidden from md and up so tablet and desktop stay unchanged. */
export function MobileHero() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] flex-col overflow-hidden md:hidden">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <Image
          src={ASSETS.hero.scene}
          alt=""
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="animate-zoom object-cover object-[center_28%]"
        />
        <div className="absolute inset-0 bg-background/40" />
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pt-3">
        <HeroStage className="max-w-[22.5rem]" />
      </div>

      <div className="relative z-10 shrink-0 px-4 pb-6 pt-1">
        <p
          className="hero-rise font-display text-[clamp(2.75rem,12.5vw,3.4rem)] font-black uppercase italic leading-none tracking-tight text-foreground"
          style={rise(16, 0.5, 0)}
        >
          <span className="whitespace-nowrap">
            {SITE.nameUpper}
            <sup className="ml-0.5 text-[0.35em] font-bold not-italic">{'\u2122'}</sup>
          </span>
        </p>
        <p
          className="hero-rise mt-2 text-[0.65rem] font-semibold uppercase tracking-eyebrow text-foreground/75"
          style={rise(10, 0.45, 0.08)}
        >
          {SITE.tagline}
        </p>
        <p
          className="hero-rise mt-2.5 font-display text-[1.65rem] font-black uppercase italic leading-none text-neon"
          style={rise(10, 0.45, 0.14)}
        >
          {COPY.heroProduct}
        </p>
        <span
          className="hero-grow mt-3 block h-1.5 w-16 origin-left rounded-full bg-neon glow-neon"
          style={rise(0, 0.5, 0.2)}
          aria-hidden
        />
        <p className="hero-rise mt-3 max-w-md text-sm leading-snug text-foreground/85" style={rise(10, 0.45, 0.24)}>
          {COPY.heroBody}
        </p>
        <div className="hero-rise mt-5 grid grid-cols-2 gap-2.5" style={rise(12, 0.45, 0.3)}>
          <Link
            href={ROUTES.menu}
            className="inline-flex min-h-12 min-w-0 items-center justify-center rounded-full bg-neon-deep px-2 text-[0.65rem] font-bold uppercase tracking-[0.05em] text-foreground transition duration-300 hover:-translate-y-0.5 neon-outline"
          >
            Open Menu
          </Link>
          <OrderButton size="lg" variant="outline" label="Bulk Orders" className="min-h-12 min-w-0 px-2 text-[0.65rem] tracking-[0.05em] hover:-translate-y-0.5 hover:bg-background/60" />
        </div>
      </div>
    </section>
  );
}
