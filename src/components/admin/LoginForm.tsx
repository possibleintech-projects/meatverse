'use client';

import { useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { adminButton, adminInput } from '@/components/admin/menu/fields';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils/cn';

/** Only same-site admin paths are allowed as a post-login destination. */
function safeCallback(value: string | null): string {
  return value && value.startsWith(ADMIN_ROUTES.root) && !value.startsWith('//') ? value : ADMIN_ROUTES.dashboard;
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    const result = await signIn('credentials', { email: form.get('email'), password: form.get('password'), redirect: false });
    setBusy(false);
    if (!result || result.error) {
      setError(ADMIN_COPY.invalidLogin);
      return;
    }
    router.replace(safeCallback(params.get('callbackUrl')));
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block text-xs font-bold uppercase tracking-button text-admin-muted">
        {ADMIN_COPY.email}
        <input name="email" type="email" required autoComplete="username" className={cn(adminInput, 'mt-1 min-h-12')} />
      </label>
      <label className="block text-xs font-bold uppercase tracking-button text-admin-muted">
        {ADMIN_COPY.password}
        <input name="password" type="password" required autoComplete="current-password" className={cn(adminInput, 'mt-1 min-h-12')} />
      </label>
      {error ? <p role="alert" className="text-sm text-neon-deep">{error}</p> : null}
      <button type="submit" disabled={busy} className={cn(adminButton, 'min-h-12 w-full bg-neon-deep text-admin-bg hover:bg-neon')}>
        {busy ? ADMIN_COPY.signingIn : ADMIN_COPY.signIn}
      </button>
    </form>
  );
}
