import { adminInput } from '@/components/admin/menu/fields';
import { ADMIN_CASH_COPY } from '@/constants/admin-cash';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';

type CashChangeProps = {
  total: number;
  /** Digits typed by staff. Kept only on this screen, never sent with the order. */
  given: string;
  onGiven: (value: string) => void;
};

/** Indian notes a customer is likely to pay with. */
const NOTES = [50, 100, 200, 500, 2000];
const SUGGESTIONS = 3;
const MAX_DIGITS = 6;

/** Amounts a customer could hand over in notes: ₹536 gives ₹550, ₹600, ₹1000; a round ₹100 also offers exact. */
export function likelyPayments(total: number): number[] {
  const rounded = NOTES.map((note) => Math.ceil(total / note) * note).filter((amount) => amount >= total);
  return [...new Set(rounded)].sort((a, b) => a - b).slice(0, SUGGESTIONS);
}

/** Cash the customer handed over, in one row: typed, or a tap on a likely note. The change shows beside the total. */
export function CashChange({ total, given, onGiven }: CashChangeProps) {
  const paid = Number(given) || 0;
  return (
    <div className="flex items-center gap-1.5">
      <label className="relative w-24 shrink-0">
        <span className="sr-only">{ADMIN_CASH_COPY.cashGiven}</span>
        <span aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-admin-muted">
          ₹
        </span>
        <input
          value={given}
          onChange={(event) => onGiven(event.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS))}
          inputMode="numeric"
          enterKeyHint="done"
          placeholder={ADMIN_CASH_COPY.cashGivenShort}
          autoComplete="off"
          className={cn(adminInput, 'min-h-9 pl-6 pr-2 font-semibold tabular-nums md:min-h-10')}
        />
      </label>
      {likelyPayments(total).map((amount) => (
        <button
          key={amount}
          type="button"
          aria-pressed={paid === amount}
          onClick={() => onGiven(String(amount))}
          className={cn(
            'min-h-9 min-w-0 flex-1 touch-manipulation rounded-full border px-1 text-xs font-semibold tabular-nums transition md:min-h-10 lg:text-sm',
            paid === amount ? 'border-admin-ink bg-admin-ink text-admin-bg' : 'border-admin-line bg-admin-bg text-admin-ink hover:border-admin-ink',
          )}
        >
          {formatPrice(amount)}
        </button>
      ))}
    </div>
  );
}

/** "Give back ₹22" or "Still to pay ₹40" for the total row; nothing until cash given is entered. */
export function CashChangeResult({ total, given }: { total: number; given: string }) {
  const paid = Number(given) || 0;
  if (paid <= 0) return null;
  const change = paid - total;
  return (
    <span aria-live="polite" className={cn('block text-xs font-semibold tabular-nums', change >= 0 ? 'text-admin-green-ink' : 'text-neon-deep')}>
      {change >= 0 ? ADMIN_CASH_COPY.returnChange : ADMIN_CASH_COPY.shortBy} {formatPrice(Math.abs(change))}
    </span>
  );
}
