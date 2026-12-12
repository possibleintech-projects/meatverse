import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { ADMIN_ROUTES } from '@/constants/routes';
import { auth, isAdminRole } from '@/lib/auth/auth';

/** Server-side session check backs up the proxy redirect. */
export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!isAdminRole(session?.user?.role)) redirect(ADMIN_ROUTES.login);
  return <AdminShell>{children}</AdminShell>;
}
