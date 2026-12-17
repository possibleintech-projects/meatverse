import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import { cn } from '@/lib/utils/cn';
import type { AdminCategory } from '@/types/admin';

type CashCategoryChipsProps = {
  categories: AdminCategory[];
  value: string | null;
  onChange: (categoryId: string | null) => void;
  /** row = swipeable on phones, wrapping from sm. rail = one column for tablets, every category in reach. */
  layout: 'row' | 'rail';
  className?: string;
};

const LAYOUT = {
  row: {
    list: 'flex gap-1.5 overflow-x-auto p-0.5 [scrollbar-width:none] sm:flex-wrap',
    button: 'min-h-11 shrink-0 rounded-full px-3.5 xl:min-h-9 xl:px-3 xl:pointer-coarse:min-h-11 2xl:text-sm',
  },
  rail: { list: 'flex flex-col gap-1.5', button: 'min-h-11 w-full shrink-0 rounded-xl px-2 leading-tight' },
} as const;

export function CashCategoryChips({ categories, value, onChange, layout, className }: CashCategoryChipsProps) {
  const options = [{ id: null, name: ADMIN_CASH_COPY.allCategories }, ...categories];
  return (
    <div role="group" aria-label={ADMIN_CASH_COPY.categoriesLabel} className={cn(LAYOUT[layout].list, className)}>
      {options.map((option) => (
        <button
          key={option.id ?? 'all'}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            'touch-manipulation border text-xs font-semibold transition',
            LAYOUT[layout].button,
            value === option.id ? 'border-admin-ink bg-admin-ink text-admin-bg' : 'border-admin-line bg-admin-bg text-admin-ink hover:border-admin-ink',
          )}
        >
          {option.name}
        </button>
      ))}
    </div>
  );
}
