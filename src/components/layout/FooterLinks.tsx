import Link from 'next/link';
import { COPY } from '@/constants/copy';
import { NAV_LINKS } from '@/constants/nav';
import { categoryPath } from '@/constants/routes';
import type { NavCategory } from '@/types/components';
type FooterNavProps = {
  title: string;
  links: readonly { href: string; label: string }[];
  className?: string;
};

const headingClass = 'text-xs font-semibold uppercase tracking-eyebrow text-lime';
const linkClass = 'inline-flex min-h-9 items-center text-sm text-muted transition hover:text-neon';

function FooterNav({ title, links, className }: FooterNavProps) {
  return (
    <nav aria-label={title} className={className}>
      <p className={headingClass}>{title}</p>
      <ul className="mt-2 md:mt-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function FooterQuickLinks({ className }: { className?: string }) {
  return <FooterNav title={COPY.footerQuickLinks} links={NAV_LINKS} className={className} />;
}

export function FooterMenuLinks({ className, categories }: { className?: string; categories: readonly NavCategory[] }) {
  const links = categories.map((category) => ({ href: categoryPath(category.slug), label: category.name }));
  return <FooterNav title={COPY.footerMenu} links={links} className={className} />;
}
