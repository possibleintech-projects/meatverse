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

/** Cash the customer handed over, and the change to give back. Only for the counter; nothing here is saved. */
export function CashChange({ total, given, onGiven }: CashChangeProps) {
  const paid = Number(given) || 0;
  const change = paid - total;
  return (
    <div className="space-y-2 rounded-xl bg-admin-soft p-2.5">
      <div className="flex items-center gap-3">
        <label className="relative w-28 shrink-0">
          <span className="sr-only">{ADMIN_CASH_COPY.cashGiven}</span>
          <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-admin-muted">
            ₹
          </span>
          <input
            value={given}
            onChange={(event) => onGiven(event.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS))}
            inputMode="numeric"
            enterKeyHint="done"
            placeholder={ADMIN_CASH_COPY.cashGiven}
            autoComplete="off"
            className={cn(adminInput, 'pl-7 font-semibold tabular-nums')}
          />
        </label>
        <p aria-live="polite" className="min-w-0 flex-1 text-right leading-tight">
          {paid > 0 ? (
            <>
              <span className="block text-xs text-admin-muted">{change >= 0 ? ADMIN_CASH_COPY.returnChange : ADMIN_CASH_COPY.shortBy}</span>
              <span className={cn('block font-display text-2xl font-bold tabular-nums', change >= 0 ? 'text-admin-green-ink' : 'text-neon-deep')}>{formatPrice(Math.abs(change))}</span>
            </>
          ) : (
            <span className="text-xs text-admin-muted">{ADMIN_CASH_COPY.changeHint}</span>
          )}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {likelyPayments(total).map((amount) => (
          <button
            key={amount}
            type="button"
            aria-pressed={paid === amount}
            onClick={() => onGiven(String(amount))}
            className={cn(
              'min-h-9 flex-1 touch-manipulation rounded-full border px-3 text-sm font-semibold tabular-nums transition pointer-coarse:min-h-11',
              paid === amount ? 'border-admin-ink bg-admin-ink text-admin-bg' : 'border-admin-line bg-admin-bg text-admin-ink hover:border-admin-ink',
            )}
          >
            {formatPrice(amount)}
          </button>
        ))}
      </div>
    </div>
  );
}
