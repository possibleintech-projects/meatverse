-- PhonePe stays the default. Cash is only used for admin walk-in orders.
alter table public.orders
  add column if not exists payment_method text not null default 'phonepe';

alter table public.orders
  drop constraint if exists orders_payment_method_check;

alter table public.orders
  add constraint orders_payment_method_check
  check (payment_method in ('phonepe', 'cash'));

-- Issues a daily token and puts the order in the kitchen queue without marking payment.
-- Used when staff create a cash order and collect the money later.
create or replace function public.assign_cash_order_token(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_date  date := (now() at time zone 'Asia/Kolkata')::date;
  v_token integer;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'order_not_found';
  end if;
  if v_order.payment_method <> 'cash' then
    raise exception 'not_cash_order';
  end if;
  if v_order.token_number is not null then
    return v_order;
  end if;

  insert into public.daily_tokens (token_date, last_token)
  values (v_date, 1)
  on conflict (token_date) do update set last_token = public.daily_tokens.last_token + 1
  returning last_token into v_token;

  update public.orders
     set status       = 'paid',
         token_number = v_token,
         token_date   = v_date,
         updated_at   = now()
   where id = p_order_id
  returning * into v_order;

  return v_order;
end;
$$;

-- Marks an unpaid cash order as paid without changing its kitchen status or token.
create or replace function public.collect_cash_payment(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'order_not_found';
  end if;
  if v_order.payment_method <> 'cash' then
    raise exception 'not_cash_order';
  end if;
  if v_order.payment_status = 'paid' then
    return v_order;
  end if;

  update public.orders
     set payment_status = 'paid',
         paid_at        = now(),
         updated_at     = now()
   where id = p_order_id
  returning * into v_order;

  return v_order;
end;
$$;

revoke all on function public.assign_cash_order_token(uuid) from public, anon, authenticated;
revoke all on function public.collect_cash_payment(uuid) from public, anon, authenticated;
grant execute on function public.assign_cash_order_token(uuid) to service_role;
grant execute on function public.collect_cash_payment(uuid) to service_role;
