-- =====================================================================
-- Staycation Checklist - database schema
-- Run once in Supabase: SQL Editor -> New query -> Run
-- =====================================================================

-- ---------- TABLES ----------

-- User profile (created automatically on first Google sign-in)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  name        text,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

-- Checklist templates, e.g. "Mudik" or "Staycation"
create table if not exists public.checklists (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  created_by  uuid references public.profiles(id) default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id) default auth.uid(),
  updated_at  timestamptz not null default now()
);

-- Items inside a template
create table if not exists public.checklist_items (
  id           uuid primary key default gen_random_uuid(),
  checklist_id uuid not null references public.checklists(id) on delete cascade,
  text         text not null,
  created_by   uuid references public.profiles(id) default auth.uid(),
  created_at   timestamptz not null default now(),
  updated_by   uuid references public.profiles(id) default auth.uid(),
  updated_at   timestamptz not null default now()
);

-- One "trip" = result of starting a template (contains a copy of its items)
create table if not exists public.trips (
  id           uuid primary key default gen_random_uuid(),
  checklist_id uuid references public.checklists(id) on delete set null,
  title        text not null,
  created_by   uuid references public.profiles(id) default auth.uid(),
  created_at   timestamptz not null default now(),
  updated_by   uuid references public.profiles(id) default auth.uid(),
  updated_at   timestamptz not null default now()
);

-- Items inside a trip, plus who checked them
create table if not exists public.trip_items (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips(id) on delete cascade,
  text        text not null,
  is_done     boolean not null default false,
  done_by     uuid references public.profiles(id),
  done_at     timestamptz,
  created_by  uuid references public.profiles(id) default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id) default auth.uid(),
  updated_at  timestamptz not null default now()
);

create index if not exists checklist_items_checklist_idx on public.checklist_items(checklist_id);
create index if not exists trips_created_idx on public.trips(created_at desc);
create index if not exists trip_items_trip_idx on public.trip_items(trip_id);

-- ---------- TRIGGERS ----------

-- 1. Create / update the profile automatically when a user signs in with Google
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.email),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        name = excluded.name,
        avatar_url = excluded.avatar_url;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. On every row update -> record when and by whom
create or replace function public.touch_row()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

drop trigger if exists checklists_touch on public.checklists;
create trigger checklists_touch before update on public.checklists
  for each row execute function public.touch_row();

drop trigger if exists checklist_items_touch on public.checklist_items;
create trigger checklist_items_touch before update on public.checklist_items
  for each row execute function public.touch_row();

drop trigger if exists trips_touch on public.trips;
create trigger trips_touch before update on public.trips
  for each row execute function public.touch_row();

drop trigger if exists trip_items_touch on public.trip_items;
create trigger trip_items_touch before update on public.trip_items
  for each row execute function public.touch_row();

-- 3. When an item is checked -> record who and when. When unchecked -> cleared.
create or replace function public.trip_item_done_stamp()
returns trigger
language plpgsql
as $$
begin
  if new.is_done and not coalesce(old.is_done, false) then
    new.done_by := auth.uid();
    new.done_at := now();
  elsif not new.is_done then
    new.done_by := null;
    new.done_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists trip_items_done_stamp on public.trip_items;
create trigger trip_items_done_stamp before update on public.trip_items
  for each row execute function public.trip_item_done_stamp();

-- ---------- FUNCTION: start a trip from a template ----------
-- Copies all template items into a new trip in a single transaction.
create or replace function public.start_trip(p_checklist_id uuid, p_title text)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  new_trip_id uuid;
begin
  insert into public.trips (checklist_id, title)
  values (p_checklist_id, p_title)
  returning id into new_trip_id;

  insert into public.trip_items (trip_id, text)
  select new_trip_id, ci.text
  from public.checklist_items ci
  where ci.checklist_id = p_checklist_id
  order by ci.created_at;

  return new_trip_id;
end;
$$;

grant execute on function public.start_trip(uuid, text) to authenticated;

-- ---------- ROW LEVEL SECURITY ----------
-- Every signed-in user (via Google) can view and modify the shared data.

alter table public.profiles        enable row level security;
alter table public.checklists      enable row level security;
alter table public.checklist_items enable row level security;
alter table public.trips           enable row level security;
alter table public.trip_items      enable row level security;

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

do $$
declare
  t text;
begin
  foreach t in array array['checklists', 'checklist_items', 'trips', 'trip_items']
  loop
    execute format('drop policy if exists "%1$s_all" on public.%1$s', t);
    execute format(
      'create policy "%1$s_all" on public.%1$s for all to authenticated using (true) with check (true)',
      t
    );
  end loop;
end $$;

-- ---------- REALTIME (live updates across all devices) ----------
do $$
begin
  alter publication supabase_realtime add table public.trips;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.trip_items;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.checklists;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.checklist_items;
exception when duplicate_object then null;
end $$;

-- ---------- BACKFILL: users who existed before this schema was run ----------
insert into public.profiles (id, email, name, avatar_url)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', u.email),
  u.raw_user_meta_data->>'avatar_url'
from auth.users u
on conflict (id) do nothing;
