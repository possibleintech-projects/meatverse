import Image from 'next/image';
import { ASSETS } from '@/constants/assets';
import { COPY } from '@/constants/copy';
import { SITE } from '@/constants/site';
import { cn } from '@/lib/utils/cn';

const SIZES = {
  sm: { mark: 'size-8 md:size-9', text: 'text-base md:text-xl' },
  lg: { mark: 'size-16', text: 'text-3xl' },
} as const;

/** Alien mark + MEATVERSE wordmark, for the admin sidebar, header and login card. */
// wordmarkClassName lets the collapsed sidebar hide the text and keep the mark.
export function AdminLogo({ size = 'sm', className, wordmarkClassName }: { size?: keyof typeof SIZES; className?: string; wordmarkClassName?: string }) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2', className)} role="img" aria-label={COPY.logoAlt}>
      <Image src={ASSETS.brand.mark} alt="" width={64} height={64} priority className={cn('shrink-0 object-contain', SIZES[size].mark)} />
      <span className={cn('truncate font-display font-black uppercase italic leading-none', SIZES[size].text, wordmarkClassName)} aria-hidden>
        {SITE.nameUpper}
        <span className="text-neon-deep">.</span>
      </span>
    </span>
  );
}
