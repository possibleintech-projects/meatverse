'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { DownloadPdfButton } from '@/components/admin/DownloadPdfButton';
import { SegmentedControl } from '@/components/admin/SegmentedControl';
import { CustomerColumns, CustomerRow } from '@/components/admin/customers/CustomerRow';
import { ADMIN_COPY } from '@/constants/admin';
import { ADMIN_CUSTOMER_COPY } from '@/constants/admin-customers';
import { API } from '@/constants/api';
import { POLL_MS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { isRepeat, matchesCustomer, sortCustomers, type CustomerSort } from '@/lib/admin/customer-stats';
import { apiFetch } from '@/lib/api/fetcher';
import type { CustomerList as CustomerListData } from '@/types/admin';

const SORTS = [
  { id: 'recent', label: ADMIN_CUSTOMER_COPY.sortRecent },
  { id: 'visits', label: ADMIN_CUSTOMER_COPY.sortVisits },
  { id: 'spend', label: ADMIN_CUSTOMER_COPY.sortSpend },
] as const;

const notice = 'rounded-2xl border border-dashed border-admin-line p-6 text-center text-sm text-admin-muted';

export function CustomerList() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'all' | 'repeat'>('all');
  const [sort, setSort] = useState<CustomerSort>('recent');
  const { data, isError, isPending } = useQuery({
    queryKey: QUERY_KEYS.customers,
    queryFn: () => apiFetch<CustomerListData>(API.admin.customers),
    refetchInterval: POLL_MS.adminLists,
  });

  const customers = data?.customers ?? [];
  const shown = sortCustomers(
    customers.filter((customer) => (group === 'all' || isRepeat(customer)) && matchesCustomer(customer, query)),
    sort,
  );
  const groups = [
    { id: 'all', label: ADMIN_CUSTOMER_COPY.filterAll(customers.length) },
    { id: 'repeat', label: ADMIN_CUSTOMER_COPY.filterRepeat(customers.filter(isRepeat).length) },
  ] as const;
  async function downloadPdf() {
    const { downloadCustomersReport } = await import('@/lib/pdf/customers-report');
    await downloadCustomersReport({
      customers: shown,
      repeatOnly: group === 'repeat',
      sortLabel: SORTS.find((option) => option.id === sort)?.label ?? '',
      query,
      untrackedCount: data?.untrackedCount ?? 0,
    });
  }
  const empty = query.trim() ? ADMIN_CUSTOMER_COPY.noMatch : group === 'repeat' ? ADMIN_CUSTOMER_COPY.noRepeat : ADMIN_CUSTOMER_COPY.noCustomers;

  return (
    <div className="space-y-4">
      <PageHeader
        title={ADMIN_CUSTOMER_COPY.title}
        description={ADMIN_CUSTOMER_COPY.subtitle}
        actions={<DownloadPdfButton onDownload={downloadPdf} disabled={shown.length === 0} />}
      />
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <AdminSearch value={query} onChange={setQuery} placeholder={ADMIN_CUSTOMER_COPY.search} />
        </div>
        <div className="flex flex-wrap gap-2">
          <SegmentedControl label={ADMIN_CUSTOMER_COPY.filterLabel} options={groups} value={group} onChange={setGroup} />
          <SegmentedControl label={ADMIN_CUSTOMER_COPY.sortLabel} options={SORTS} value={sort} onChange={setSort} />
        </div>
      </div>
      {isError ? <p className="text-neon-deep">{ADMIN_COPY.loadError}</p> : null}
      {isPending ? <p className={notice}>{ADMIN_CUSTOMER_COPY.loading}</p> : null}
      {data && shown.length === 0 ? <p className={notice}>{empty}</p> : null}
      {shown.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-admin-line bg-admin-bg shadow-sm">
          <CustomerColumns />
          <ul className="divide-y divide-admin-line">
            {shown.map((customer) => (
              <CustomerRow key={customer.phone} customer={customer} />
            ))}
          </ul>
        </div>
      ) : null}
      {data && data.untrackedCount > 0 ? <p className="text-xs text-admin-muted md:text-sm">{ADMIN_CUSTOMER_COPY.untracked(data.untrackedCount)}</p> : null}
    </div>
  );
}
