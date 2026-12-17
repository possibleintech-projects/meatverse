import { cn } from '@/lib/utils/cn';

type CustomerAvatarProps = { name: string; repeat: boolean; size?: 'md' | 'lg' };

function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words.at(-1) : '']
    .map((word) => Array.from(word ?? '')[0] ?? '')
    .join('')
    .toUpperCase();
}

/** Initials. Green marks a returning customer, grey a first-timer. */
export function CustomerAvatar({ name, repeat, size = 'md' }: CustomerAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold',
        size === 'lg' ? 'size-14 text-lg' : 'size-10 text-sm',
        repeat ? 'bg-admin-green-soft text-admin-green-ink' : 'bg-admin-soft text-admin-muted',
      )}
    >
      {initials(name)}
    </span>
  );
}
