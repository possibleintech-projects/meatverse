import Image from 'next/image';
import Link from 'next/link';
import { UtensilsCrossed } from 'lucide-react';
import { STORY_SPEAKERS, type StorySpeaker } from '@/constants/story';
import { cn } from '@/lib/utils/cn';

const CHIP_TONE = {
  lime: { ring: 'ring-lime/70', name: 'text-lime', bg: 'border-lime/25 bg-lime/10' },
  teal: { ring: 'ring-teal/70', name: 'text-teal', bg: 'border-teal/25 bg-teal/10' },
  neon: { ring: 'ring-neon/70', name: 'text-neon', bg: 'border-neon/25 bg-neon/10' },
  muted: { ring: 'ring-line', name: 'text-muted', bg: 'border-line bg-surface-raised' },
} as const;

/** A character's name in running text: a small avatar and the name in their chat colour. */
export function CharacterChip({ speaker, label }: { speaker: StorySpeaker; label: string }) {
  const meta = STORY_SPEAKERS[speaker];
  const tone = CHIP_TONE[meta.tone];

  return (
    <span className={cn('mx-0.5 inline-flex translate-y-px items-center gap-1 rounded-full border py-0.5 pl-0.5 pr-2 align-baseline', tone.bg)}>
      {meta.avatar ? (
        <span className={cn('relative size-4 shrink-0 overflow-hidden rounded-full ring-1 md:size-[1.125rem]', tone.ring)}>
          <Image src={meta.avatar} alt="" fill sizes="18px" className="object-cover" />
        </span>
      ) : null}
      <span className={cn('text-[0.85em] font-semibold not-italic leading-none', tone.name)}>{label}</span>
    </span>
  );
}

/** A dish name in running text: a gold tag that opens the matching menu page. */
export function DishTag({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className="mx-0.5 inline-flex translate-y-px items-center gap-1 rounded-sm bg-crumb/15 px-1.5 py-0.5 align-baseline text-[0.92em] font-semibold text-crumb underline decoration-crumb/70 decoration-1 underline-offset-4 transition hover:bg-crumb/25 hover:text-foreground hover:decoration-foreground"
    >
      <UtensilsCrossed className="size-3.5 shrink-0" aria-hidden />
      {label}
    </Link>
  );
}
