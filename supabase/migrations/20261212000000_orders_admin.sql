-- Meatverse: admins, shop settings, menu, orders, daily IST tokens.
-- Supabase is the database only. Auth is NextAuth credentials against `admins`.
-- All writes go through Next.js API routes with the service role key.

create extension if not exists pgcrypto;

-- ── Admins ─────────────────────────────────────────────────────────────
create table if not exists public.admins (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  password_hash text not null,
  name          text,
  role          text not null default 'admin' check (role in ('admin')),
  created_at    timestamptz not null default now()
);

-- ── Shop settings (singleton) ──────────────────────────────────────────
create table if not exists public.shop_settings (
  id         smallint primary key default 1 check (id = 1),
  is_open    boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.shop_settings (id) values (1) on conflict (id) do nothing;

-- ── Menu ───────────────────────────────────────────────────────────────
create table if not exists public.menu_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  hook        text not null default '',
  filter      text not null,
  menu_image  text not null default '',
  dish_image  text not null default '',
  photo       text not null default '',
  title_lines jsonb not null default '[]'::jsonb,
  food_leads  boolean not null default false,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- One row per variety (Solo Wings 4, Winger 6ix, ...).
create table if not exists public.menu_items (
  id          uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories (id) on delete cascade,
  slug        text not null unique,
  name        text not null,
  price_inr   integer not null check (price_inr >= 0),
  note        text not null default '',
  badge       text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists menu_items_category_idx on public.menu_items (category_id, sort_order);

-- category_id set   → add-on for that category (cheese, kuboos).
-- category_id null  → global order modifier (extra spicy, no mayo), shown on every dish.
create table if not exists public.menu_addons (
  id          uuid primary key default gen_random_uuid(),
  category_id uuid references public.menu_categories (id) on delete cascade,
  slug        text not null unique,
  label       text not null,
  note        text not null default '',
  price_inr   integer not null default 0 check (price_inr >= 0),
  is_enabled  boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Orders ─────────────────────────────────────────────────────────────
create table if not exists public.orders (
  id                        uuid primary key default gen_random_uuid(),
  token_number              integer,
  token_date                date,
  customer_name             text not null,
  customer_phone            text,
  notes                     text,
  status                    text not null default 'pending_payment'
                              check (status in ('pending_payment', 'paid', 'preparing', 'ready', 'failed')),
  payment_status            text not null default 'pending'
                              check (payment_status in ('pending', 'paid', 'failed')),
  total_inr                 integer not null check (total_inr >= 0),
  phonepe_merchant_order_id text unique,
  phonepe_transaction_id    text,
  paid_at                   timestamptz,
  preparing_at              timestamptz,
  ready_at                  timestamptz,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now(),
  unique (token_date, token_number)
);
create index if not exists orders_status_idx on public.orders (status, paid_at);
create index if not exists orders_ready_idx on public.orders (ready_at) where status = 'ready';

create table if not exists public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders (id) on delete cascade,
  menu_item_id   uuid references public.menu_items (id) on delete set null,
  name           text not null,
  category_name  text not null default '',
  unit_price_inr integer not null check (unit_price_inr >= 0),
  qty            integer not null check (qty > 0),
  addons         jsonb not null default '[]'::jsonb,
  line_total_inr integer not null check (line_total_inr >= 0),
  created_at     timestamptz not null default now()
);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- Daily token counter. Resets because each IST date gets its own row.
create table if not exists public.daily_tokens (
  token_date date primary key,
  last_token integer not null default 0
);

-- ── Atomic payment → token assignment ──────────────────────────────────
-- Idempotent: a second call for a paid order returns it unchanged,
-- so the webhook and the status poll can both call it safely.
create or replace function public.mark_order_paid(p_order_id uuid, p_transaction_id text default null)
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

  if v_order.payment_status = 'paid' then
    return v_order;
  end if;

  insert into public.daily_tokens (token_date, last_token)
  values (v_date, 1)
  on conflict (token_date) do update set last_token = public.daily_tokens.last_token + 1
  returning last_token into v_token;

  update public.orders
     set payment_status         = 'paid',
         status                 = 'paid',
         token_number           = v_token,
         token_date             = v_date,
         paid_at                = now(),
         phonepe_transaction_id = coalesce(p_transaction_id, phonepe_transaction_id),
         updated_at             = now()
   where id = p_order_id
  returning * into v_order;

  return v_order;
end;
$$;

revoke all on function public.mark_order_paid(uuid, text) from public, anon, authenticated;
grant execute on function public.mark_order_paid(uuid, text) to service_role;

-- ── Row level security ─────────────────────────────────────────────────
-- Service role bypasses RLS. Anon may only read the active menu and shop state.
alter table public.admins          enable row level security;
alter table public.shop_settings   enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items      enable row level security;
alter table public.menu_addons     enable row level security;
alter table public.orders          enable row level security;
alter table public.order_items     enable row level security;
alter table public.daily_tokens    enable row level security;

drop policy if exists "public read shop" on public.shop_settings;
create policy "public read shop" on public.shop_settings for select using (true);

drop policy if exists "public read active categories" on public.menu_categories;
create policy "public read active categories" on public.menu_categories
  for select using (is_active);

drop policy if exists "public read active items" on public.menu_items;
create policy "public read active items" on public.menu_items
  for select using (
    is_active and exists (
      select 1 from public.menu_categories c where c.id = category_id and c.is_active
    )
  );

drop policy if exists "public read enabled addons" on public.menu_addons;
create policy "public read enabled addons" on public.menu_addons for select using (is_enabled);
-- No anon policies on admins, orders, order_items or daily_tokens: deny by default.
