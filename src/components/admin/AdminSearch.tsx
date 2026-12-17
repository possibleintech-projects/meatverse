'use client';

import { Search } from 'lucide-react';

type AdminSearchProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

export function AdminSearch({ value, onChange, placeholder }: AdminSearchProps) {
  return (
    <label className="relative block">
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-admin-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-10 w-full rounded-full md:min-h-12 border border-admin-line bg-admin-soft pl-11 pr-4 text-sm text-admin-ink outline-none transition focus:border-neon pointer-coarse:text-base"
      />
    </label>
  );
}
