import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import { COPY } from '@/constants/copy';

type StoryUpNextProps = {
  href: string;
  /** For example "Chapter 02" or "Finale". */
  label: string;
  title: string;
  lead?: string;
  image: string;
};

/** Teaser at the end of a chapter that leads into the next one. */
export function StoryUpNext({ href, label, title, lead, image }: StoryUpNextProps) {
  return (
    <a
      href={href}
      className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-3 transition hover:border-neon/40 md:p-4"
    >
      <span className="relative hidden size-20 shrink-0 overflow-hidden rounded-xl border border-line sm:block md:size-24">
        <Image src={image} alt="" fill sizes="96px" className="object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-[11px] font-semibold uppercase tracking-eyebrow text-lime">
          {COPY.storyUpNext} · {label}
        </span>
        <span className="mt-1 block font-display text-xl font-black uppercase italic leading-display md:text-2xl">{title}</span>
        {lead ? <span className="mt-1 block truncate text-sm text-muted">{lead}</span> : null}
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden />
    </a>
  );
}
