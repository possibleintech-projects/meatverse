-- Optional photo per dish. Empty means the admin shows the category photo instead.
alter table public.menu_items
  add column if not exists photo text not null default '';
