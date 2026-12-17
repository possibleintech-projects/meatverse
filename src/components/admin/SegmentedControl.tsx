import { cn } from '@/lib/utils/cn';

type SegmentedControlProps<T extends string> = {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** Pick one of a few options, all visible at once. */
export function SegmentedControl<T extends string>({ label, options, value, onChange, className }: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn('inline-flex rounded-full border border-admin-line bg-admin-soft p-1', className)}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            'min-h-9 flex-1 touch-manipulation whitespace-nowrap rounded-full px-3 text-xs font-semibold transition pointer-coarse:min-h-11 lg:text-sm xl:px-4',
            value === option.id ? 'bg-admin-ink text-admin-bg' : 'text-admin-muted hover:text-admin-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
