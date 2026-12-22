import Image from 'next/image';
import { ASSETS } from '@/constants/assets';
import { SITE_CREDIT } from '@/constants/site';

export function FooterCredit() {
  return (
    <a
      href={SITE_CREDIT.href}
      target="_blank"
      rel="noopener"
      aria-label={`${SITE_CREDIT.label} ${SITE_CREDIT.name}`}
      className="group inline-flex items-center gap-2.5 transition"
    >
      <span>{SITE_CREDIT.label}</span>
      <span className="inline-flex items-center rounded-md bg-foreground px-2 py-0.5 shadow-sm transition group-hover:shadow-[0_0_14px_var(--color-neon)]">
        <Image
          src={ASSETS.brand.pitLogo}
          alt={SITE_CREDIT.name}
          width={400}
          height={220}
          className="h-7 w-auto"
        />
      </span>
    </a>
  );
}
