'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { DownloadPdfButton } from '@/components/admin/DownloadPdfButton';
import { CustomerOrder } from '@/components/admin/customers/CustomerOrder';
import { CustomerProfile } from '@/components/admin/customers/CustomerProfile';
import { ADMIN_CUSTOMER_COPY } from '@/constants/admin-customers';
import { API } from '@/constants/api';
import { POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { ADMIN_ROUTES } from '@/constants/routes';
import { apiFetch } from '@/lib/api/fetcher';
import type { CustomerDetail as CustomerDetailData } from '@/types/admin';

/** Profile beside the order history; stacked below lg. */
export function CustomerDetail({ phone }: { phone: string }) {
  const { data, isError, isPending, error } = useQuery({
    queryKey: QUERY_KEYS.customer(phone),
    queryFn: () => apiFetch<CustomerDetailData>(API.admin.customer(phone)),
    refetchInterval: POLL_MS.adminLists,
  });

  async function downloadPdf() {
    if (!data) return;
    const { downloadCustomerReport } = await import('@/lib/pdf/customer-report');
    await downloadCustomerReport(data);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={ADMIN_ROUTES.customers} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-admin-muted transition hover:text-admin-ink">
          <ArrowLeft className="size-4" aria-hidden />
          {ADMIN_CUSTOMER_COPY.back}
        </Link>
        {data ? <DownloadPdfButton onDownload={downloadPdf} /> : null}
      </div>
      {isError ? <p className="text-neon-deep">{error.message || ADMIN_CUSTOMER_COPY.notFound}</p> : null}
      {isPending ? <p className="text-sm text-admin-muted">{ADMIN_CUSTOMER_COPY.loadingOne}</p> : null}
      {data ? (
        <div className="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-6">
          <div className="lg:sticky lg:top-20">
            <CustomerProfile customer={data} />
          </div>
          <section aria-labelledby="customer-history" className="min-w-0">
            <h2 id="customer-history" className="mb-3 text-base font-bold md:text-lg">
              {ADMIN_CUSTOMER_COPY.history}
            </h2>
            <ul className="space-y-3">
              {data.orders.map((order) => (
                <CustomerOrder key={order.id} order={order} />
              ))}
            </ul>
          </section>
        </div>
      ) : null}
    </div>
  );
}
