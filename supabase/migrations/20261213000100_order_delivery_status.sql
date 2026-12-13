-- Keep delivered orders in paid revenue history while removing them from active kitchen/token boards.
alter table public.orders
  drop constraint if exists orders_status_check;

alter table public.orders
  add constraint orders_status_check
  check (status in ('pending_payment', 'paid', 'preparing', 'ready', 'delivered', 'failed'));
