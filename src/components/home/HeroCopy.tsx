import type { CSSProperties } from 'react';
import Link from 'next/link';
import { OrderButton } from '@/components/shared/OrderButton';
import { COPY } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { SITE } from '@/constants/site';

const letters = SITE.nameUpper.split('');

/** Entrance timing as CSS variables. The hero is plain HTML and animates in with CSS, so it never waits for hydration. */
function rise(y: number, duration: number, delay: number): CSSProperties {
  return { '--rise-y': `${y}px`, '--rise-dur': `${duration}s`, '--rise-delay': `${delay}s` } as CSSProperties;
}

export function HeroCopy() {
  return (
    <div className="relative z-10 min-w-0 max-w-2xl">
      <p className="flex flex-col gap-3 md:gap-4">
        <span className="inline-flex" aria-hidden />
        <span className="flex flex-wrap items-start pr-3" aria-label={SITE.nameUpper}>
          {letters.map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              aria-hidden
              className="hero-rise font-display text-[clamp(2.5rem,6.2vw,5.75rem)] font-black uppercase italic leading-none text-foreground"
              style={rise(36, 0.55, 0.08 + index * 0.05)}
            >
              {letter}
            </span>
          ))}
          <sup
            aria-hidden
            className="hero-rise ml-1 mt-2 text-[0.35em] font-bold not-italic md:mt-3"
            style={rise(0, 0.4, 0.08 + letters.length * 0.05)}
          >
            {'\u2122'}
          </sup>
        </span>
      </p>
      <p
        className="hero-rise mt-3 text-sm font-semibold uppercase tracking-eyebrow text-foreground/75 md:mt-4 md:text-base"
        style={rise(12, 0.5, 0.55)}
      >
        {SITE.tagline}
      </p>
      <p
        className="hero-rise mt-5 font-display text-2xl font-black uppercase italic text-neon md:mt-6 md:text-3xl lg:text-4xl"
        style={rise(12, 0.5, 0.65)}
      >
        {COPY.heroProduct}
      </p>
      <span
        className="hero-grow mt-5 block h-1.5 w-20 origin-left rounded-full bg-neon glow-neon"
        style={rise(0, 0.6, 0.7)}
        aria-hidden
      />
      <p
        className="hero-rise mt-6 max-w-md text-sm leading-relaxed text-foreground/85 md:text-lg lg:text-lg"
        style={rise(28, 0.7, 0.75)}
      >
        {COPY.heroBody}
      </p>
      <div className="hero-rise mt-8 flex flex-wrap gap-3 sm:gap-4 md:max-lg:flex-nowrap md:max-lg:gap-2" style={rise(16, 0.45, 0.85)}>
        <Link
          href={ROUTES.menu}
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-neon-deep px-5 text-xs font-bold uppercase tracking-button text-foreground transition duration-300 hover:-translate-y-0.5 neon-outline sm:px-6 sm:text-sm md:min-h-14 md:px-8 md:text-base md:max-lg:min-h-12 md:max-lg:px-4 md:max-lg:text-xs"
        >
          Open Menu
        </Link>
        <OrderButton size="lg" variant="outline" className="shrink-0 px-5 text-xs hover:-translate-y-0.5 hover:bg-background/60 sm:px-6 sm:text-sm md:px-8 md:text-base md:max-lg:min-h-12 md:max-lg:px-4 md:max-lg:text-xs" label="Bulk Orders" />
      </div>
    </div>
  );
}
