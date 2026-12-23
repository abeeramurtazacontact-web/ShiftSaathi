-- Migration 0001: Initial moves table (idempotent) + shared updated_at trigger helper
-- Safe to run on both fresh databases and existing ShiftSaathi projects.

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.moves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  from_city text not null,
  to_city text not null,
  move_type text not null,
  items jsonb not null default '[]'::jsonb,
  move_date date,
  estimated_cost numeric,
  cost_breakdown jsonb,
  plan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.moves
  add column if not exists updated_at timestamptz not null default now();

create index if not exists moves_user_id_created_at_idx
  on public.moves (user_id, created_at desc);

drop trigger if exists moves_set_updated_at on public.moves;
create trigger moves_set_updated_at
  before update on public.moves
  for each row execute function public.set_updated_at();

alter table public.moves enable row level security;

drop policy if exists "Users can view own moves" on public.moves;
create policy "Users can view own moves"
  on public.moves for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own moves" on public.moves;
create policy "Users can insert own moves"
  on public.moves for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own moves" on public.moves;
create policy "Users can update own moves"
  on public.moves for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own moves" on public.moves;
create policy "Users can delete own moves"
  on public.moves for delete
  using (auth.uid() = user_id);
