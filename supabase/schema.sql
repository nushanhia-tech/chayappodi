-- ============================================================
-- Chayappodi (Tea Powder) Donation Programme - Supabase Schema
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Orders Table
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_code text unique not null,
  name text not null,
  address text not null,
  phone text not null,
  place text not null,
  latitude double precision,
  longitude double precision,
  is_care_of boolean not null default false,
  care_of_name text,
  qty_1kg integer not null default 0 check (qty_1kg >= 0),
  qty_half_kg integer not null default 0 check (qty_half_kg >= 0),
  total_kg numeric(10, 2) not null default 0,
  extra_donation numeric(12, 2) not null default 0,
  total_amount numeric(12, 2) not null default 0,
  utr_number text,
  screenshot_url text,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'verified', 'rejected')),
  order_status text not null default 'received' check (order_status in ('received', 'packed', 'shipped', 'delivered')),
  created_at timestamptz not null default now()
);

alter table public.orders add column if not exists extra_donation numeric(12, 2) not null default 0;

create index if not exists idx_orders_order_code on public.orders (order_code);
create index if not exists idx_orders_phone on public.orders (phone);
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_care_of on public.orders (care_of_name) where is_care_of = true;

-- 2. Stock Logs Table
create table if not exists public.stock_logs (
  id uuid primary key default uuid_generate_v4(),
  change_kg numeric(10, 2) not null,
  type text not null check (type in ('restock', 'order_deduction', 'adjustment')),
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_stock_logs_created_at on public.stock_logs (created_at desc);

-- 3. App Settings Table (Singleton row id = 1)
create table if not exists public.app_settings (
  id integer primary key default 1 check (id = 1),
  price_1kg numeric(10, 2) not null default 500,
  price_half_kg numeric(10, 2) not null default 260,
  upi_id text not null default 'chayappodi@upi',
  merchant_name text not null default 'Chayappodi Donation Programme',
  carousel_images jsonb not null default '["/images/tea-1.svg", "/images/tea-2.svg", "/images/tea-3.svg"]'::jsonb,
  admin_pin text not null default '2026',
  updated_at timestamptz not null default now()
);

-- Ensure admin_pin exists on existing installations
alter table public.app_settings add column if not exists admin_pin text not null default '2026';

-- Seed default settings
insert into public.app_settings (id, price_1kg, price_half_kg, upi_id, merchant_name, carousel_images)
values (
  1,
  500,
  260,
  'chayappodi@upi',
  'Chayappodi Donation Programme',
  '["/images/tea-1.svg", "/images/tea-2.svg", "/images/tea-3.svg"]'::jsonb
)
on conflict (id) do nothing;

-- Seed initial stock if empty
insert into public.stock_logs (change_kg, type, note)
select 250, 'restock', 'Initial Programme Opening Stock'
where not exists (select 1 from public.stock_logs);

-- ============================================================
-- Table Grants & Row Level Security (RLS) Policies
-- ============================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.orders to anon, authenticated;
grant select, insert, update, delete on table public.stock_logs to anon, authenticated;
grant select, insert, update, delete on table public.app_settings to anon, authenticated;

alter table public.orders enable row level security;
alter table public.stock_logs enable row level security;
alter table public.app_settings enable row level security;

-- Orders: Public can read (for leaderboard, stats & order tracking) and insert new orders
drop policy if exists "Public can read orders" on public.orders;
create policy "Public can read orders"
  on public.orders for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders"
  on public.orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admins can update orders" on public.orders;
drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated admins can delete orders" on public.orders;
drop policy if exists "Admins can delete orders" on public.orders;
create policy "Admins can delete orders"
  on public.orders for delete
  to anon, authenticated
  using (true);

-- Stock Logs: Public can read current stock; admins can insert/manage
drop policy if exists "Public can read stock_logs" on public.stock_logs;
create policy "Public can read stock_logs"
  on public.stock_logs for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated admins can insert stock_logs" on public.stock_logs;
drop policy if exists "Public can log order deductions" on public.stock_logs;
drop policy if exists "Admins can insert stock_logs" on public.stock_logs;
create policy "Admins can insert stock_logs"
  on public.stock_logs for insert
  to anon, authenticated
  with check (true);

-- App Settings: Public can read; admins can update
drop policy if exists "Public can read app_settings" on public.app_settings;
create policy "Public can read app_settings"
  on public.app_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated admins can update app_settings" on public.app_settings;
drop policy if exists "Admins can update app_settings" on public.app_settings;
create policy "Admins can update app_settings"
  on public.app_settings for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Admins can insert app_settings" on public.app_settings;
create policy "Admins can insert app_settings"
  on public.app_settings for insert
  to anon, authenticated
  with check (true);

-- ============================================================
-- Storage Bucket for Carousel Images & Payment Screenshots
-- ============================================================
insert into storage.buckets (id, name, public)
values ('chayappodi-media', 'chayappodi-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view chayappodi-media" on storage.objects;
create policy "Public can view chayappodi-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'chayappodi-media');

drop policy if exists "Public can upload payment screenshots" on storage.objects;
create policy "Public can upload payment screenshots"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'chayappodi-media');

drop policy if exists "Authenticated admins can delete chayappodi-media" on storage.objects;
drop policy if exists "Admins can delete chayappodi-media" on storage.objects;
create policy "Admins can delete chayappodi-media"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'chayappodi-media');
