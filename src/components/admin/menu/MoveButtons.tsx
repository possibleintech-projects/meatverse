'use client';

import { ChevronDown, ChevronUp } from 'lucide-react';
import { ADMIN_COPY } from '@/constants/admin';

type MoveButtonsProps = {
  name: string;
  index: number;
  count: number;
  onMove: (direction: -1 | 1) => void;
  disabled?: boolean;
};

const buttonClass =
  'inline-flex size-9 items-center justify-center text-admin-muted transition hover:bg-admin-soft hover:text-admin-ink disabled:opacity-30 disabled:hover:bg-transparent';

/** Up / down arrows for display order. Large enough to tap on a tablet. */
export function MoveButtons({ name, index, count, onMove, disabled }: MoveButtonsProps) {
  return (
    <span className="inline-flex shrink-0 divide-x divide-admin-line overflow-hidden rounded-full border border-admin-line bg-admin-bg" role="group" aria-label={`${ADMIN_COPY.reorder}: ${name}`}>
      <button type="button" className={buttonClass} disabled={disabled || index === 0} onClick={() => onMove(-1)}>
        <ChevronUp className="size-4" aria-hidden />
        <span className="sr-only">{ADMIN_COPY.moveUp}</span>
      </button>
      <button type="button" className={buttonClass} disabled={disabled || index === count - 1} onClick={() => onMove(1)}>
        <ChevronDown className="size-4" aria-hidden />
        <span className="sr-only">{ADMIN_COPY.moveDown}</span>
      </button>
    </span>
  );
}
