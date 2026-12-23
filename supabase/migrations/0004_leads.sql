-- Migration 0004: consent-gated leads table (idempotent)
-- Personal contact fields are strictly forbidden when consent = false.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  city_from text not null check (char_length(city_from) between 2 and 60),
  city_to text not null check (char_length(city_to) between 2 and 60),
  home_size text not null check (home_size in ('1 Bedroom', '2 Bedroom', '3 Bedroom', 'Full House', 'Office')),
  target_month text check (target_month is null or target_month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  consent boolean not null default false,
  contact_email text check (contact_email is null or (char_length(contact_email) between 5 and 120 and position('@' in contact_email) > 1)),
  contact_phone text check (contact_phone is null or char_length(contact_phone) between 7 and 24),
  ip_hash text not null check (char_length(ip_hash) = 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leads_no_pii_without_consent check (
    consent = true or (contact_email is null and contact_phone is null)
  )
);

create index if not exists leads_created_at_idx
  on public.leads (created_at desc);

create index if not exists leads_route_idx
  on public.leads (city_from, city_to, home_size);

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

alter table public.leads enable row level security;

drop policy if exists "Anon can insert leads with consent rules" on public.leads;
create policy "Anon can insert leads with consent rules"
  on public.leads for insert
  to anon, authenticated
  with check (
    char_length(ip_hash) = 64
    and (consent = true or (contact_email is null and contact_phone is null))
  );

drop policy if exists "Admins can view leads" on public.leads;
create policy "Admins can view leads"
  on public.leads for select
  using (public.is_admin());
