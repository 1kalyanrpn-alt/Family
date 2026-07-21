create extension if not exists pgcrypto;

create table if not exists public.family_profiles (
  id uuid primary key default gen_random_uuid(),
  household_id text not null,
  name text not null,
  role text not null default 'Family member',
  avatar_color text not null default '#e50914',
  created_at timestamptz not null default now()
);

create table if not exists public.household_records (
  id uuid primary key default gen_random_uuid(),
  household_id text not null,
  category text not null check (category in ('movies','songs','investments','subscriptions','utilities','bank_accounts','birthdays')),
  title text not null,
  details text,
  amount numeric(14,2),
  event_date date,
  image_url text,
  created_by_profile_id uuid references public.family_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists family_profiles_household_idx on public.family_profiles(household_id);
create index if not exists household_records_household_category_idx on public.household_records(household_id,category);

alter table public.family_profiles enable row level security;
alter table public.household_records enable row level security;

-- Prototype access only. Replace with authenticated household policies before storing sensitive information.
drop policy if exists "prototype profiles select" on public.family_profiles;
drop policy if exists "prototype profiles insert" on public.family_profiles;
drop policy if exists "prototype profiles update" on public.family_profiles;
drop policy if exists "prototype profiles delete" on public.family_profiles;
create policy "prototype profiles select" on public.family_profiles for select to anon using (true);
create policy "prototype profiles insert" on public.family_profiles for insert to anon with check (true);
create policy "prototype profiles update" on public.family_profiles for update to anon using (true) with check (true);
create policy "prototype profiles delete" on public.family_profiles for delete to anon using (true);

drop policy if exists "prototype records select" on public.household_records;
drop policy if exists "prototype records insert" on public.household_records;
drop policy if exists "prototype records update" on public.household_records;
drop policy if exists "prototype records delete" on public.household_records;
create policy "prototype records select" on public.household_records for select to anon using (true);
create policy "prototype records insert" on public.household_records for insert to anon with check (true);
create policy "prototype records update" on public.household_records for update to anon using (true) with check (true);
create policy "prototype records delete" on public.household_records for delete to anon using (true);

grant usage on schema public to anon;
grant select,insert,update,delete on public.family_profiles to anon;
grant select,insert,update,delete on public.household_records to anon;

do $$ begin
  alter publication supabase_realtime add table public.family_profiles;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.household_records;
exception when duplicate_object then null; end $$;

insert into public.family_profiles(household_id,name,role,avatar_color)
select 'mylife-hub-family','Kalyan','Admin','#e50914'
where not exists(select 1 from public.family_profiles where household_id='mylife-hub-family' and name='Kalyan');

insert into public.family_profiles(household_id,name,role,avatar_color)
select 'mylife-hub-family','Lalitha','Parent','#6a5acd'
where not exists(select 1 from public.family_profiles where household_id='mylife-hub-family' and name='Lalitha');

insert into public.family_profiles(household_id,name,role,avatar_color)
select 'mylife-hub-family','Kishore','Family member','#00897b'
where not exists(select 1 from public.family_profiles where household_id='mylife-hub-family' and name='Kishore');
