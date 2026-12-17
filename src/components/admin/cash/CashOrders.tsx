'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import { CashOrderForm } from '@/components/admin/cash/CashOrderForm';
import { ADMIN_COPY } from '@/constants/admin';

export function CashOrders() {
  const [token, setToken] = useState<number | null>(null);

  return (
    <div className="space-y-4">
      <PageHeader title={ADMIN_COPY.cashTitle} description={ADMIN_COPY.pageSubtitles.cash} />
      {token !== null ? (
        <p role="status" className="rounded-2xl border border-admin-green/50 bg-admin-green-soft px-4 py-3 text-sm font-semibold text-admin-green-ink">
          {ADMIN_COPY.cashOrderAdded(token)}
        </p>
      ) : null}
      <CashOrderForm onCreated={setToken} />
    </div>
  );
}
