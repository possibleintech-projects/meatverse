import { Suspense } from 'react';
import { LoginForm } from '@/components/admin/LoginForm';
import { ADMIN_COPY } from '@/constants/admin';
import { AdminLogo } from '@/components/admin/AdminLogo';

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-admin-soft p-4">
      <div className="w-full max-w-sm rounded-3xl border border-admin-line bg-admin-bg p-6 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <AdminLogo size="lg" className="flex-col gap-3" />
          <h1 className="mt-3 text-sm font-semibold text-admin-muted">{ADMIN_COPY.loginTitle}</h1>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
