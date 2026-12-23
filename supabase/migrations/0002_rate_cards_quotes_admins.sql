-- Migration 0002: admins, rate_cards, quotes, mover_applications (idempotent)
-- Strict RLS: anon can only INSERT pending quotes and new mover applications.
-- Only users listed in public.admins can read/moderate raw rows.

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists admins_set_updated_at on public.admins;
create trigger admins_set_updated_at
  before update on public.admins
  for each row execute function public.set_updated_at();

alter table public.admins enable row level security;

-- Helper used by RLS policies so we never duplicate the admin subquery.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "Admins can view own admin row" on public.admins;
create policy "Admins can view own admin row"
  on public.admins for select
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- rate_cards (versioned city/vehicle assumptions used by the estimator)
-- ---------------------------------------------------------------------------
create table if not exists public.rate_cards (
  id uuid primary key default gen_random_uuid(),
  city text not null check (char_length(city) between 1 and 60),
  vehicle text not null check (char_length(vehicle) between 2 and 60),
  base_pkr integer not null check (base_pkr >= 0 and base_pkr <= 500000),
  per_km_pkr integer not null check (per_km_pkr >= 0 and per_km_pkr <= 5000),
  local_base_pkr integer not null default 5000 check (local_base_pkr >= 0 and local_base_pkr <= 500000),
  local_per_room_pkr integer not null default 3500 check (local_per_room_pkr >= 0 and local_per_room_pkr <= 100000),
  local_per_km_pkr integer not null default 70 check (local_per_km_pkr >= 0 and local_per_km_pkr <= 5000),
  packing_per_room_pkr integer not null default 4500 check (packing_per_room_pkr >= 0 and packing_per_room_pkr <= 100000),
  packing_per_item_pkr integer not null default 150 check (packing_per_item_pkr >= 0 and packing_per_item_pkr <= 50000),
  labour_base_pkr integer not null default 3500 check (labour_base_pkr >= 0 and labour_base_pkr <= 100000),
  labour_per_room_pkr integer not null default 2500 check (labour_per_room_pkr >= 0 and labour_per_room_pkr <= 100000),
  loading_base_pkr integer not null default 2500 check (loading_base_pkr >= 0 and loading_base_pkr <= 100000),
  loading_per_room_pkr integer not null default 2000 check (loading_per_room_pkr >= 0 and loading_per_room_pkr <= 100000),
  floor_charge_pkr integer not null default 800 check (floor_charge_pkr >= 0 and floor_charge_pkr <= 50000),
  insurance_rate numeric(5,4) not null default 0.0150 check (insurance_rate >= 0 and insurance_rate <= 0.25),
  source text not null check (char_length(source) between 2 and 120),
  effective_date date not null,
  status text not null default 'draft' check (status in ('active', 'draft', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists rate_cards_city_status_date_idx
  on public.rate_cards (city, status, effective_date desc);

drop trigger if exists rate_cards_set_updated_at on public.rate_cards;
create trigger rate_cards_set_updated_at
  before update on public.rate_cards
  for each row execute function public.set_updated_at();

alter table public.rate_cards enable row level security;

drop policy if exists "Public can read active rate cards" on public.rate_cards;
create policy "Public can read active rate cards"
  on public.rate_cards for select
  using (status = 'active' or public.is_admin());

drop policy if exists "Admins can insert rate cards" on public.rate_cards;
create policy "Admins can insert rate cards"
  on public.rate_cards for insert
  with check (public.is_admin());

drop policy if exists "Admins can update rate cards" on public.rate_cards;
create policy "Admins can update rate cards"
  on public.rate_cards for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete rate cards" on public.rate_cards;
create policy "Admins can delete rate cards"
  on public.rate_cards for delete
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- quotes (anonymous community-submitted prices; never exposed raw publicly)
-- ---------------------------------------------------------------------------
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  city_from text not null check (char_length(city_from) between 2 and 60),
  city_to text not null check (char_length(city_to) between 2 and 60),
  home_size text not null check (home_size in ('1 Bedroom', '2 Bedroom', '3 Bedroom', 'Full House', 'Office')),
  distance_band text not null check (distance_band in ('0-40km', '41-150km', '151-450km', '451-900km', '900km+')),
  price_pkr integer not null check (price_pkr >= 3000 and price_pkr <= 2000000),
  month text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  has_lift boolean not null default false,
  floors integer not null default 0 check (floors >= 0 and floors <= 30),
  notes text check (notes is null or char_length(notes) <= 240),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  ip_hash text not null check (char_length(ip_hash) = 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists quotes_route_size_status_idx
  on public.quotes (city_from, city_to, home_size, status);

create index if not exists quotes_status_created_idx
  on public.quotes (status, created_at desc);

create index if not exists quotes_ip_hash_created_idx
  on public.quotes (ip_hash, created_at desc);

drop trigger if exists quotes_set_updated_at on public.quotes;
create trigger quotes_set_updated_at
  before update on public.quotes
  for each row execute function public.set_updated_at();

alter table public.quotes enable row level security;

drop policy if exists "Anon can insert pending quotes" on public.quotes;
create policy "Anon can insert pending quotes"
  on public.quotes for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and price_pkr >= 3000
    and price_pkr <= 2000000
    and char_length(ip_hash) = 64
  );

drop policy if exists "Admins can view quotes" on public.quotes;
create policy "Admins can view quotes"
  on public.quotes for select
  using (public.is_admin());

drop policy if exists "Admins can moderate quotes" on public.quotes;
create policy "Admins can moderate quotes"
  on public.quotes for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete quotes" on public.quotes;
create policy "Admins can delete quotes"
  on public.quotes for delete
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- mover_applications (pilot partner sign-ups; admin-only SELECT)
-- ---------------------------------------------------------------------------
create table if not exists public.mover_applications (
  id uuid primary key default gen_random_uuid(),
  company text not null check (char_length(company) between 2 and 100),
  city text not null check (char_length(city) between 2 and 60),
  services text[] not null check (coalesce(array_length(services, 1), 0) between 1 and 5),
  phone text not null check (char_length(phone) between 7 and 24),
  email text not null check (char_length(email) between 5 and 120 and position('@' in email) > 1),
  status text not null default 'new' check (status in ('new', 'reviewing', 'approved', 'rejected')),
  ip_hash text not null check (char_length(ip_hash) = 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mover_applications_status_created_idx
  on public.mover_applications (status, created_at desc);

drop trigger if exists mover_applications_set_updated_at on public.mover_applications;
create trigger mover_applications_set_updated_at
  before update on public.mover_applications
  for each row execute function public.set_updated_at();

alter table public.mover_applications enable row level security;

drop policy if exists "Anon can submit mover applications" on public.mover_applications;
create policy "Anon can submit mover applications"
  on public.mover_applications for insert
  to anon, authenticated
  with check (status = 'new' and char_length(ip_hash) = 64);

drop policy if exists "Admins can view mover applications" on public.mover_applications;
create policy "Admins can view mover applications"
  on public.mover_applications for select
  using (public.is_admin());

drop policy if exists "Admins can update mover applications" on public.mover_applications;
create policy "Admins can update mover applications"
  on public.mover_applications for update
  using (public.is_admin())
  with check (public.is_admin());
