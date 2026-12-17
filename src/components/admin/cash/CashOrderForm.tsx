'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CashDishPicker } from '@/components/admin/cash/CashDishPicker';
import { CashSelectedLines } from '@/components/admin/cash/CashSelectedLines';
import { lineTotal, type CashDraftLine } from '@/components/admin/cash/cash-line';
import { adminButton, adminInput } from '@/components/admin/menu/fields';
import { ADMIN_COPY } from '@/constants/admin';
import { API } from '@/constants/api';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { CHECKOUT_LIMITS } from '@/constants/orders';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useAdminMenu } from '@/hooks/useAdminMenu';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import { digitsOnlyPhone, INDIAN_MOBILE, normalisePhone } from '@/lib/checkout/phone';
import { formatPrice } from '@/lib/menu/format-price';
import { cn } from '@/lib/utils/cn';
import type { OrderView } from '@/types/checkout';
import type { ItemRow } from '@/types/db';

type CashOrderFormProps = { onCreated: (token: number) => void };

export function CashOrderForm({ onCreated }: CashOrderFormProps) {
  const queryClient = useQueryClient();
  const { data: menu, isError } = useAdminMenu();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [cashReceived, setCashReceived] = useState(true);
  const [lines, setLines] = useState<CashDraftLine[]>([]);
  const [error, setError] = useState<string | null>(null);

  const allAddons = useMemo(() => (menu ? [...menu.categories.flatMap((category) => category.addons), ...menu.modifiers] : []), [menu]);
  const total = lines.reduce((sum, line) => sum + lineTotal(line, allAddons), 0);

  const create = useMutation({
    mutationFn: () =>
      apiFetch<OrderView>(API.admin.cashOrders, {
        method: 'POST',
        ...jsonBody({
          customerName: name.trim(),
          customerPhone: normalisePhone(phone.trim()),
          cashReceived,
          lines: lines.map((line) => ({ itemId: line.itemId, qty: line.qty, addonIds: line.addonIds })),
        }),
      }),
    onSuccess: (order) => {
      setName('');
      setPhone('');
      setCashReceived(true);
      setLines([]);
      setError(null);
      onCreated(order.tokenNumber ?? 0);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.orders });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.display });
    },
    onError: (cause) => setError(cause instanceof Error ? cause.message : ADMIN_COPY.cashOrderFailed),
  });

  const addDish = (item: ItemRow, categoryId: string) => {
    setLines((current) => [
      ...current,
      { key: `${item.id}-${Date.now()}`, itemId: item.id, name: item.name, categoryId, qty: 1, addonIds: [], unitPriceInr: item.price_inr },
    ]);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleanPhone = normalisePhone(phone.trim());
    if (!name.trim()) return setError(CHECKOUT_COPY.nameRequired);
    if (cleanPhone && !INDIAN_MOBILE.test(cleanPhone)) return setError(CHECKOUT_COPY.phoneInvalid);
    if (lines.length === 0) return setError(ADMIN_COPY.pickDishes);
    setError(null);
    create.mutate();
  };

  if (isError) return <p className="text-neon-deep">{ADMIN_COPY.loadError}</p>;
  if (!menu) return null;

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 lg:grid-cols-2">
      <CashDishPicker menu={menu} onAdd={addDish} />
      <div className="space-y-3">
        <CashSelectedLines menu={menu} lines={lines} onChange={setLines} />
        <label className="block text-xs font-semibold md:text-sm">
          {ADMIN_COPY.customerName}
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={CHECKOUT_LIMITS.nameMax} autoComplete="name" className={adminInput} />
        </label>
        <label className="block text-xs font-semibold md:text-sm">
          {ADMIN_COPY.customerPhone}
          <input value={phone} onChange={(event) => setPhone(digitsOnlyPhone(event.target.value))} inputMode="numeric" autoComplete="tel" maxLength={CHECKOUT_LIMITS.phoneDigits} className={adminInput} />
        </label>
        <label className="block text-xs font-semibold md:text-sm">
          {ADMIN_COPY.cashStatus}
          <select value={cashReceived ? 'yes' : 'no'} onChange={(event) => setCashReceived(event.target.value === 'yes')} className={adminInput}>
            <option value="yes">{ADMIN_COPY.cashReceived}</option>
            <option value="no">{ADMIN_COPY.cashNotReceived}</option>
          </select>
        </label>
        <p className="font-display text-xl font-bold">
          {ADMIN_COPY.cashTotal} {formatPrice(total)}
        </p>
        {error ? <p role="alert" className="text-sm text-neon-deep">{error}</p> : null}
        <button type="submit" disabled={create.isPending} className={cn(adminButton, 'w-full bg-neon-deep text-admin-bg hover:bg-neon')}>
          {create.isPending ? ADMIN_COPY.addingCashOrder : ADMIN_COPY.addCashOrder}
        </button>
      </div>
    </form>
  );
}
