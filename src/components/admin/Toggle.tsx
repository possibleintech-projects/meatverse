'use client';

import { cn } from '@/lib/utils/cn';

type ToggleProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  size?: 'md' | 'lg';
};

/** Accessible switch with large tap target for tablets. */
export function Toggle({ checked, onChange, label, disabled, size = 'md' }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex shrink-0 items-center rounded-full transition disabled:opacity-50',
        size === 'lg' ? 'h-9 w-16' : 'h-7 w-12',
        checked ? 'bg-admin-green' : 'bg-admin-line',
      )}
    >
      <span
        className={cn(
          'inline-block rounded-full bg-admin-bg shadow transition',
          size === 'lg' ? 'size-7' : 'size-5',
          checked ? (size === 'lg' ? 'translate-x-8' : 'translate-x-6') : 'translate-x-1',
        )}
      />
    </button>
  );
}
