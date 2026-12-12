-- New Supabase projects no longer auto-grant Data API roles access to tables in `public`.
-- The app reads and writes only through Next.js with the service role key, so grant
-- service_role explicitly. anon and authenticated get nothing; RLS stays on as a backstop.

grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.admins,
  public.shop_settings,
  public.menu_categories,
  public.menu_items,
  public.menu_addons,
  public.orders,
  public.order_items,
  public.daily_tokens
to service_role;

grant usage, select on all sequences in schema public to service_role;
grant execute on function public.mark_order_paid(uuid, text) to service_role;

-- Tables added by future migrations get the same access without remembering to grant it.
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
