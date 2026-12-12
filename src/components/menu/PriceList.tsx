import { BADGE_LABEL, COPY } from '@/constants/copy';
import { formatPrice } from '@/lib/menu/format-price';
import type { PriceListProps } from '@/types/components';
import type { MenuItem } from '@/types/menu';

export function PriceRowText({ item }: { item: MenuItem }) {
  return (
    <div>
      {item.badge ? (
        <p className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{BADGE_LABEL[item.badge]}</p>
      ) : null}
      <p className="font-medium">{item.name}</p>
      {item.note ? <p className="text-sm text-muted">{item.note}</p> : null}
    </div>
  );
}

function Row({ item }: { item: MenuItem }) {
  return (
    <li className="flex items-center justify-between gap-3 py-3 md:gap-4 md:py-4">
      <div className="min-w-0 flex-1">
        <PriceRowText item={item} />
      </div>
      <p className="shrink-0 font-display text-2xl font-bold text-lime md:text-3xl">{formatPrice(item.priceInr)}</p>
    </li>
  );
}

export function PriceList({ items, addons }: PriceListProps) {
  return (
    <div>
      {items.length > 0 ? (
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <Row key={item.id} item={item} />
          ))}
        </ul>
      ) : null}
      {addons && addons.length > 0 ? (
        <div className={items.length > 0 ? 'mt-8' : undefined}>
          <h2 className="text-xs font-semibold uppercase tracking-eyebrow text-lime">{COPY.addons}</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {addons.map((item) => (
              <Row key={item.id} item={item} />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
