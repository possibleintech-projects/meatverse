'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import posthog from 'posthog-js';
import { FieldError, RequiredMark, fieldClass } from '@/components/order/FormField';
import { API } from '@/constants/api';
import { CHECKOUT_COPY } from '@/constants/checkout-copy';
import { CHECKOUT_LIMITS } from '@/constants/orders';
import { useCart } from '@/hooks/useCart';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import { digitsOnlyPhone, INDIAN_MOBILE, normalisePhone } from '@/lib/checkout/phone';
import { cn } from '@/lib/utils/cn';
import { RESUME_ORDER_STORAGE_KEY, saveCartDraft, savePaymentRedirect, savePendingTodayOrder } from '@/lib/orders/today-orders';

type Errors = { name?: string; phone?: string };

async function placeOrderAndPay(input: { customerName: string; customerPhone: string; lines: ReturnType<typeof useCart>['lines']; resumeOrderId?: string }) {
  if (input.resumeOrderId) {
    const payment = await apiFetch<{ redirectUrl: string }>(API.phonepePay, { method: 'POST', ...jsonBody({ orderId: input.resumeOrderId }) });
    return { ...payment, orderId: input.resumeOrderId, resumed: true };
  }
  const order = await apiFetch<{ id: string; totalInr: number }>(API.orders, {
    method: 'POST',
    ...jsonBody({
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      lines: input.lines.map((line) => ({ itemId: line.itemId, qty: line.qty, addonIds: line.addons.map((addon) => addon.id) })),
    }),
  });
  savePendingTodayOrder(order.id, order.totalInr, input.lines);
  const payment = await apiFetch<{ redirectUrl: string }>(API.phonepePay, { method: 'POST', ...jsonBody({ orderId: order.id }) });
  return { ...payment, orderId: order.id, resumed: false };
}

export function CheckoutForm({ disabled }: { disabled: boolean }) {
  const { lines, totalInr } = useCart();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [resumeOrderId, setResumeOrderId] = useState<string | null>(null);
  const [resumeLoaded, setResumeLoaded] = useState(false);

  useEffect(() => {
    const initial = window.setTimeout(() => {
      try { setResumeOrderId(window.localStorage.getItem(RESUME_ORDER_STORAGE_KEY)); } catch { setResumeOrderId(null); }
      setResumeLoaded(true);
    }, 0);
    return () => window.clearTimeout(initial);
  }, []);
  useEffect(() => {
    if (resumeLoaded && !resumeOrderId) saveCartDraft(lines, totalInr);
  }, [lines, resumeLoaded, resumeOrderId, totalInr]);

  const pay = useMutation({
    mutationFn: placeOrderAndPay,
    onSuccess: ({ redirectUrl, orderId }) => {
      posthog.capture('payment_redirected', { total_inr: totalInr });
      savePaymentRedirect(orderId, redirectUrl);
      try {
        if (window.localStorage.getItem(RESUME_ORDER_STORAGE_KEY) === orderId) window.localStorage.removeItem(RESUME_ORDER_STORAGE_KEY);
      } catch { /* Payment redirect should not depend on storage availability. */ }
      window.location.assign(redirectUrl);
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleanPhone = normalisePhone(phone.trim());
    const next: Errors = {
      name: name.trim() ? undefined : CHECKOUT_COPY.nameRequired,
      phone: cleanPhone === '' || INDIAN_MOBILE.test(cleanPhone) ? undefined : CHECKOUT_COPY.phoneInvalid,
    };
    setErrors(next);
    if (next.name || next.phone) return;
    posthog.capture('checkout_submitted', { total_inr: totalInr, lines: lines.length });
    pay.mutate({ customerName: name.trim(), customerPhone: cleanPhone, lines, resumeOrderId: resumeOrderId ?? undefined });
  };

  const busy = pay.isPending || pay.isSuccess;

  return (
    <form onSubmit={submit} noValidate className="space-y-4 md:space-y-5">
      <label className="block text-xs font-semibold md:text-sm">
        {CHECKOUT_COPY.name}
        <RequiredMark />
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={CHECKOUT_LIMITS.nameMax} autoComplete="name" placeholder={CHECKOUT_COPY.namePlaceholder} aria-invalid={Boolean(errors.name)} aria-describedby="checkout-name-error" className={cn(fieldClass, errors.name ? 'border-neon' : 'border-line')} />
        <FieldError id="checkout-name-error" message={errors.name} />
      </label>
      <label className="block text-xs font-semibold md:text-sm">
        {CHECKOUT_COPY.phone}
        <input value={phone} onChange={(e) => setPhone(digitsOnlyPhone(e.target.value))} inputMode="numeric" autoComplete="tel" maxLength={CHECKOUT_LIMITS.phoneDigits} placeholder={CHECKOUT_COPY.phonePlaceholder} aria-invalid={Boolean(errors.phone)} aria-describedby="checkout-phone-error" className={cn(fieldClass, errors.phone ? 'border-neon' : 'border-line')} />
        <FieldError id="checkout-phone-error" message={errors.phone} />
      </label>
      <p className="text-xs leading-relaxed text-muted md:text-sm">{CHECKOUT_COPY.pickup}</p>
      {pay.isError ? (
        <p role="alert" className="rounded-2xl border border-neon/50 bg-neon-deep/10 p-3 text-sm text-neon">
          {pay.error.message || CHECKOUT_COPY.orderFailed}
        </p>
      ) : null}
      <button type="submit" disabled={disabled || busy || lines.length === 0} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-neon-deep px-6 text-sm font-bold md:min-h-14 md:text-base uppercase tracking-button glow-neon transition hover:bg-neon disabled:cursor-not-allowed disabled:opacity-50">
        {busy ? CHECKOUT_COPY.paying : resumeOrderId ? 'Complete payment' : CHECKOUT_COPY.pay}
      </button>
    </form>
  );
}
