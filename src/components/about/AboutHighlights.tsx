import { CupSoda, Drumstick, Flame, IceCreamCone, Sparkles, type LucideIcon } from 'lucide-react';
import { RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { ABOUT_HIGHLIGHTS, type AboutHighlightId } from '@/constants/about';
import { COPY } from '@/constants/copy';

const ICONS: Record<AboutHighlightId, LucideIcon> = {
  shawaya: Flame,
  infused: Sparkles,
  beverages: CupSoda,
  chicken: Drumstick,
  desserts: IceCreamCone,
};

/** The five Meatverse highlights as a card grid. */
export function AboutHighlights() {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.aboutHighlightsLabel}</p>
      <h2 className="mt-2 font-display text-4xl font-black uppercase italic leading-display md:text-6xl">
        {COPY.aboutHighlightsTitle1} <span className="text-neon">{COPY.aboutHighlightsTitle2}</span>
      </h2>
      <RevealGroup className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-10 md:gap-5 lg:grid-cols-5">
        {ABOUT_HIGHLIGHTS.map((item) => {
          const Icon = ICONS[item.id];
          return (
            <RevealItem key={item.id} className="h-full">
              <article className="flex h-full gap-4 rounded-2xl border border-lime/20 bg-surface p-5 transition duration-300 hover:-translate-y-1 hover:border-lime/60 lg:flex-col lg:gap-5 lg:p-6">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-neon/10 text-neon">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-display text-xl font-black uppercase italic leading-display md:text-2xl">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
                </div>
              </article>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </div>
  );
}
