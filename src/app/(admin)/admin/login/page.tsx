import { Suspense } from 'react';
import { LoginForm } from '@/components/admin/LoginForm';
import { ADMIN_COPY } from '@/constants/admin';
import { SITE } from '@/constants/site';

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-admin-soft p-4">
      <div className="w-full max-w-sm rounded-3xl border border-admin-line bg-admin-bg p-6 shadow-sm">
        <p className="font-display text-3xl font-black uppercase italic">
          {SITE.nameUpper}
          <span className="text-neon-deep">.</span>
        </p>
        <h1 className="mt-1 text-sm font-bold uppercase tracking-eyebrow text-admin-muted">{ADMIN_COPY.loginTitle}</h1>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
