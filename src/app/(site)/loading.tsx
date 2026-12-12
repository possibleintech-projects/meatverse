import { COPY } from '@/constants/copy';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">{COPY.loading}</span>
      <div className="h-4 w-24 animate-pulse rounded-full bg-surface" />
      <div className="h-16 w-2/3 animate-pulse rounded-2xl bg-surface" />
      <div className="h-40 animate-pulse rounded-2xl bg-surface" />
    </div>
  );
}
