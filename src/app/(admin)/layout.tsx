import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ADMIN_COPY } from '@/constants/admin';

export const metadata: Metadata = {
  title: { absolute: ADMIN_COPY.title },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-admin-bg text-admin-ink">{children}</div>;
}
