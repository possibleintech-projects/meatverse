import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { COPY } from '@/constants/copy';
import { categoryPath } from '@/constants/routes';
import { cn } from '@/lib/utils/cn';
import type { NavCategory } from '@/types/components';

type MenuDropdownProps = {
  href: string;
  label: string;
  active: boolean;
  categories: readonly NavCategory[];
};

function releaseFocus(): void {
  const element = document.activeElement;
  if (element instanceof HTMLElement) element.blur();
}

export function MenuDropdown({ href, label, active, categories }: MenuDropdownProps) {
  return (
    <div className="group relative">
      <Link
        href={href}
        aria-current={active ? 'page' : undefined}
        aria-haspopup="true"
        onClick={releaseFocus}
        className={cn(
          'relative inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-xs font-medium transition lg:text-sm',
          active ? 'text-neon' : 'text-foreground hover:text-neon',
        )}
      >
        {label}
        <ChevronDown className="size-4 transition group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden />
        {active ? <span className="absolute inset-x-0 bottom-1.5 h-0.5 rounded-full bg-neon glow-neon" /> : null}
      </Link>
      <div className="invisible absolute left-1/2 top-full z-50 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 pt-3 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 lg:w-[34rem]">
        <ul className="grid grid-cols-2 gap-1 rounded-2xl border border-neon/30 bg-surface/95 p-2 shadow-2xl backdrop-blur" aria-label={COPY.primaryNav}>
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                href={categoryPath(category.slug)}
                onClick={releaseFocus}
                className="flex min-h-11 items-center gap-3 rounded-xl p-2 text-sm font-medium transition hover:bg-surface-raised hover:text-neon"
              >
                <span className="relative size-10 shrink-0 overflow-hidden rounded-lg">
                  <Image src={category.photo} alt="" fill sizes="40px" className="object-cover" />
                </span>
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
