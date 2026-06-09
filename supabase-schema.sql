-- Supabase schema for Informed Exercise Client Map
-- Run this in your Supabase SQL Editor

create table if not exists public.clients (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  age integer,
  phone text,
  type text default 'solo' check (type in ('solo', 'couple')),
  mrt_station text,
  town text,
  zone text check (zone in ('North', 'Northeast', 'East', 'Central', 'West')),
  days_available text[] default '{}',
  preferred_time text,
  status text default 'lead' check (status in ('lead', 'confirmed', 'inactive')),
  condition text,
  notes text,
  assigned_trainer text default 'Davin',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable Row Level Security (no auth required for single user)
alter table public.clients enable row level security;

-- Allow all operations (no login required)
create policy "Allow all" on public.clients
  for all using (true) with check (true);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger clients_updated_at
  before update on public.clients
  for each row execute function update_updated_at();
