'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { User } from 'lucide-react';
import { easeOut } from '@/components/motion/variants';
import { StoryText } from '@/components/story/StoryText';
import { STORY_SPEAKERS, type StoryLine, type StorySpeaker } from '@/constants/story';
import { cn } from '@/lib/utils/cn';

const TONE = {
  lime: {
    label: 'text-lime',
    bubble: 'border-lime/40 bg-lime/10',
    tail: 'border-lime/40 bg-lime/10',
    ring: 'ring-lime/60',
  },
  teal: {
    label: 'text-teal',
    bubble: 'border-teal/40 bg-teal/10',
    tail: 'border-teal/40 bg-teal/10',
    ring: 'ring-teal/60',
  },
  neon: {
    label: 'text-neon',
    bubble: 'border-neon/45 bg-neon/10',
    tail: 'border-neon/45 bg-neon/10',
    ring: 'ring-neon/60',
  },
  muted: {
    label: 'text-muted',
    bubble: 'border-line bg-surface-raised',
    tail: 'border-line bg-surface-raised',
    ring: 'ring-line',
  },
} as const;

/** One beat of a chapter: narration, a highlighted line, or a chat bubble labelled by speaker. */
export function StoryLineView({ line, index = 0 }: { line: StoryLine; index?: number }) {
  if (line.kind === 'narration') {
    return (
      <p className="text-base leading-relaxed text-foreground/80 md:text-lg">
        <StoryText text={line.text} />
      </p>
    );
  }

  if (line.kind === 'callout') {
    return (
      <p className="font-display text-2xl font-black uppercase italic leading-display text-neon md:text-3xl">
        <StoryText text={line.text} />
      </p>
    );
  }

  return <StoryQuote speaker={line.speaker} text={line.text} index={index} />;
}

/** Messenger-style bubble. Heroes sit on the left, Gorvax and customers on the right. */
function StoryQuote({ speaker, text, index }: { speaker: StorySpeaker; text: string; index: number }) {
  const reduce = useReducedMotion();
  const meta = STORY_SPEAKERS[speaker];
  const tone = TONE[meta.tone];
  const hero = meta.side === 'hero';

  return (
    <motion.figure
      className={cn('flex max-w-[min(100%,22.5rem)] gap-2.5', hero ? 'mr-auto' : 'ml-auto flex-row-reverse')}
      initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{ duration: 0.4, delay: reduce ? 0 : index * 0.1, ease: easeOut }}
    >
      <div className={cn('relative mt-5 size-9 shrink-0 overflow-hidden rounded-full ring-2 md:mt-6 md:size-10', tone.ring)}>
        {meta.avatar ? (
          <Image src={meta.avatar} alt="" fill sizes="40px" className="object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-surface-raised text-muted" aria-hidden>
            <User className="size-4" />
          </span>
        )}
      </div>
      <div className={cn('min-w-0', hero ? 'text-left' : 'text-right')}>
        <figcaption className={cn('px-1.5 text-[11px] font-bold uppercase tracking-eyebrow', tone.label)}>{meta.name}</figcaption>
        <blockquote
          className={cn(
            'relative mt-1 border px-3.5 py-2.5 text-left text-sm font-medium leading-snug text-foreground md:px-4 md:py-3 md:text-base',
            tone.bubble,
            hero ? 'rounded-2xl rounded-tl-md' : 'rounded-2xl rounded-tr-md',
          )}
        >
          <span
            className={cn(
              'absolute top-3 size-2.5 rotate-45 border',
              tone.tail,
              hero ? '-left-[5px] border-r-0 border-t-0' : '-right-[5px] border-b-0 border-l-0',
            )}
            aria-hidden
          />
          <StoryText text={text} />
        </blockquote>
      </div>
    </motion.figure>
  );
}
