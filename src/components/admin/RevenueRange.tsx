'use client';

import { adminPill } from '@/components/admin/menu/fields';
import { useState } from 'react';
import { ADMIN_COPY, REVENUE_PRESETS } from '@/constants/admin';
import { presetRange } from '@/lib/time/ist';
import { cn } from '@/lib/utils/cn';
import type { RevenuePreset } from '@/types/admin';

type Range = { from: string; to: string };

const inputClass = 'mt-1 min-h-10 w-full rounded-xl border border-admin-line bg-admin-bg px-3 text-sm md:min-h-11';

/** Today / week / month / year presets plus a custom IST date range. */
export function RevenueRange({ value, onChange }: { value: Range; onChange: (range: Range) => void }) {
  const [preset, setPreset] = useState<RevenuePreset>('today');

  const pick = (id: RevenuePreset) => {
    setPreset(id);
    if (id !== 'custom') onChange(presetRange(id));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {REVENUE_PRESETS.map((item) => (
          <button key={item.id} type="button" aria-pressed={preset === item.id} onClick={() => pick(item.id)} className={cn(adminPill, 'border', preset === item.id ? 'border-neon-deep bg-neon-deep text-admin-bg' : 'border-admin-line text-admin-muted hover:text-admin-ink')}>
            {item.label}
          </button>
        ))}
      </div>
      {preset === 'custom' ? (
        <div className="grid max-w-md grid-cols-2 gap-3">
          <label className="text-xs font-bold uppercase tracking-button text-admin-muted">
            {ADMIN_COPY.from}
            <input type="date" value={value.from} max={value.to} onChange={(e) => e.target.value && onChange({ ...value, from: e.target.value })} className={inputClass} />
          </label>
          <label className="text-xs font-bold uppercase tracking-button text-admin-muted">
            {ADMIN_COPY.to}
            <input type="date" value={value.to} min={value.from} onChange={(e) => e.target.value && onChange({ ...value, to: e.target.value })} className={inputClass} />
          </label>
        </div>
      ) : null}
    </div>
  );
}
