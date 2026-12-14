-- ====================================================================
-- SIV LEHRI & CO — Supabase Database Schema & RLS Policies
-- ====================================================================

-- 1. EXPENSES TABLE
create table if not exists public.expenses (
  id uuid default gen_random_uuid() primary key,
  date text not null,
  paid_by text not null,
  paid_from text not null,
  category text not null,
  amount numeric not null,
  note text,
  bill_photo_url text,
  created_by text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. MONEY IN TABLE
create table if not exists public.money_in (
  id uuid default gen_random_uuid() primary key,
  date text not null,
  partner text not null,
  type text not null,
  amount numeric not null,
  mode text not null,
  note text,
  created_by text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. FABRIC PURCHASES TABLE
create table if not exists public.fabric_purchases (
  id uuid default gen_random_uuid() primary key,
  date text not null,
  supplier text not null,
  fabric_type text not null,
  meters numeric not null,
  price_per_meter numeric not null,
  total_cost numeric not null,
  transport_cost numeric default 0,
  bill_photo_url text,
  created_by text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. PRODUCTION LOTS TABLE
create table if not exists public.production_lots (
  id uuid default gen_random_uuid() primary key,
  date text not null,
  lot_number text not null,
  fabric_purchase_id uuid references public.fabric_purchases(id),
  meters_used numeric not null,
  printing_cost numeric not null,
  stitching_cost numeric not null,
  packaging_cost numeric not null,
  pieces_made integer not null,
  total_cost numeric not null,
  cost_per_piece numeric not null,
  pieces_sold integer default 0,
  created_by text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. SALES TABLE
create table if not exists public.sales (
  id uuid default gen_random_uuid() primary key,
  date text not null,
  lot_id uuid references public.production_lots(id),
  lot_name text not null,
  pieces_sold integer not null,
  selling_price_per_piece numeric not null,
  total_revenue numeric not null,
  profit numeric not null,
  margin_percent numeric not null,
  sold_where text not null,
  created_by text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. PARTNER PAYOUTS TABLE
create table if not exists public.partner_payouts (
  id uuid default gen_random_uuid() primary key,
  date text not null,
  partner text not null,
  amount numeric not null,
  mode text not null,
  note text,
  created_by text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. AUDIT LOGS TABLE
create table if not exists public.audit_logs (
  id uuid default gen_random_uuid() primary key,
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  changed_by text not null,
  details text not null,
  previous_data jsonb,
  new_data jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS)
-- ====================================================================

alter table public.expenses enable row level security;
alter table public.money_in enable row level security;
alter table public.fabric_purchases enable row level security;
alter table public.production_lots enable row level security;
alter table public.sales enable row level security;
alter table public.partner_payouts enable row level security;
alter table public.audit_logs enable row level security;

-- Allow authenticated partners full read/write access (enforced in app and database)
create policy "Allow authenticated access to expenses" on public.expenses for all to authenticated using (true) with check (true);
create policy "Allow authenticated access to money_in" on public.money_in for all to authenticated using (true) with check (true);
create policy "Allow authenticated access to fabric_purchases" on public.fabric_purchases for all to authenticated using (true) with check (true);
create policy "Allow authenticated access to production_lots" on public.production_lots for all to authenticated using (true) with check (true);
create policy "Allow authenticated access to sales" on public.sales for all to authenticated using (true) with check (true);
create policy "Allow authenticated access to partner_payouts" on public.partner_payouts for all to authenticated using (true) with check (true);
create policy "Allow authenticated access to audit_logs" on public.audit_logs for all to authenticated using (true) with check (true);
