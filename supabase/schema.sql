-- =====================================================================
-- Staycation Checklist - database schema (guest mode, share-code access)
--
-- Run in Supabase: SQL Editor -> New query -> Run
--
-- WARNING: this drops the tables and functions from the previous
-- (Google-login) version of the schema. Use a fresh project, or make sure
-- you do not need the data currently stored there.
--
-- Access model:
--   * Tables have Row Level Security enabled with NO policies, so the anon
--     key cannot read or write them directly.
--   * All access goes through the SECURITY DEFINER functions at the bottom.
--   * A checklist is addressed by its unguessable share_code (e.g. /c/3fa9...).
--     A trip is addressed by its UUID.
--   * Google sign-in is optional. A signed-in user's checklists get owner_id,
--     so they can be listed with list_my_checklists(). Guests use share links.
-- =====================================================================

-- ---------- CLEAN UP PREVIOUS VERSION ----------
drop function if exists public.handle_new_user() cascade;
drop function if exists public.touch_row() cascade;
drop function if exists public.trip_item_done_stamp() cascade;
drop function if exists public.start_trip(uuid, text) cascade;
drop table if exists public.trip_items cascade;
drop table if exists public.trips cascade;
drop table if exists public.checklist_items cascade;
drop table if exists public.checklists cascade;
drop table if exists public.profiles cascade;

-- ---------- TABLES ----------

create table public.checklists (
  id              uuid primary key default gen_random_uuid(),
  share_code      text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  title           text not null check (char_length(title) between 1 and 200),
  -- Set when a signed-in (Google) user creates the checklist; null for guests.
  -- Only used to list "your checklists". Access is still by share_code.
  owner_id        uuid,
  created_by_name text not null default 'Guest',
  created_at      timestamptz not null default now(),
  updated_by_name text not null default 'Guest',
  updated_at      timestamptz not null default now()
);

create table public.checklist_items (
  id              uuid primary key default gen_random_uuid(),
  seq             bigint generated always as identity,
  checklist_id    uuid not null references public.checklists(id) on delete cascade,
  text            text not null check (char_length(text) between 1 and 500),
  created_by_name text not null default 'Guest',
  created_at      timestamptz not null default now(),
  updated_by_name text not null default 'Guest',
  updated_at      timestamptz not null default now()
);

create table public.trips (
  id              uuid primary key default gen_random_uuid(),
  checklist_id    uuid references public.checklists(id) on delete set null,
  title           text not null check (char_length(title) between 1 and 200),
  created_by_name text not null default 'Guest',
  created_at      timestamptz not null default now(),
  updated_by_name text not null default 'Guest',
  updated_at      timestamptz not null default now()
);

create table public.trip_items (
  id              uuid primary key default gen_random_uuid(),
  seq             bigint generated always as identity,
  trip_id         uuid not null references public.trips(id) on delete cascade,
  text            text not null check (char_length(text) between 1 and 500),
  is_done         boolean not null default false,
  done_by_name    text,
  done_at         timestamptz,
  created_by_name text not null default 'Guest',
  created_at      timestamptz not null default now(),
  updated_by_name text not null default 'Guest',
  updated_at      timestamptz not null default now()
);

create index checklists_owner_idx on public.checklists(owner_id);
create index checklist_items_list_idx on public.checklist_items(checklist_id, seq);
create index trips_checklist_idx on public.trips(checklist_id, created_at desc);
create index trip_items_list_idx on public.trip_items(trip_id, seq);

-- ---------- LOCK DOWN DIRECT ACCESS ----------
alter table public.checklists      enable row level security;
alter table public.checklist_items enable row level security;
alter table public.trips           enable row level security;
alter table public.trip_items      enable row level security;

revoke all on public.checklists, public.checklist_items, public.trips, public.trip_items
  from anon, authenticated;

-- ---------- HELPERS ----------

-- Display name for attribution: trimmed, max 40 chars, defaults to 'Guest'.
create or replace function public.clean_name(p text)
returns text
language sql
immutable
as $$
  select coalesce(nullif(left(trim(p), 40), ''), 'Guest')
$$;

-- ---------- FUNCTIONS: checklists (templates) ----------

create or replace function public.create_checklist(p_title text, p_author text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
begin
  insert into public.checklists (title, owner_id, created_by_name, updated_by_name)
  values (trim(p_title), auth.uid(), clean_name(p_author), clean_name(p_author))
  returning share_code into v_code;
  return v_code;
end;
$$;

-- Checklists created by the currently signed-in user (empty for guests).
create or replace function public.list_my_checklists()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object('share_code', c.share_code, 'title', c.title, 'created_at', c.created_at)
      order by c.created_at desc
    ),
    '[]'::jsonb)
  from public.checklists c
  where auth.uid() is not null and c.owner_id = auth.uid()
$$;

create or replace function public.get_checklist(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.checklists;
begin
  select * into c from public.checklists where share_code = p_code;
  if not found then
    raise exception 'Checklist not found';
  end if;

  return jsonb_build_object(
    'checklist', to_jsonb(c),
    'items', coalesce(
      (select jsonb_agg(to_jsonb(i) order by i.seq)
         from public.checklist_items i
        where i.checklist_id = c.id),
      '[]'::jsonb),
    'trips', coalesce(
      (select jsonb_agg(
                to_jsonb(tr)
                || jsonb_build_object(
                     'total', (select count(*) from public.trip_items ti where ti.trip_id = tr.id),
                     'done',  (select count(*) from public.trip_items ti where ti.trip_id = tr.id and ti.is_done)
                   )
                order by tr.created_at desc)
         from public.trips tr
        where tr.checklist_id = c.id),
      '[]'::jsonb)
  );
end;
$$;

create or replace function public.rename_checklist(p_code text, p_title text, p_author text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.checklists
     set title = trim(p_title),
         updated_by_name = clean_name(p_author),
         updated_at = now()
   where share_code = p_code;
  if not found then
    raise exception 'Checklist not found';
  end if;
end;
$$;

create or replace function public.delete_checklist(p_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.checklists where share_code = p_code;
  if not found then
    raise exception 'Checklist not found';
  end if;
end;
$$;

create or replace function public.add_checklist_item(p_code text, p_text text, p_author text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.checklist_items (checklist_id, text, created_by_name, updated_by_name)
  select c.id, trim(p_text), clean_name(p_author), clean_name(p_author)
    from public.checklists c
   where c.share_code = p_code;
  if not found then
    raise exception 'Checklist not found';
  end if;
end;
$$;

create or replace function public.update_checklist_item(p_item_id uuid, p_text text, p_author text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.checklist_items
     set text = trim(p_text),
         updated_by_name = clean_name(p_author),
         updated_at = now()
   where id = p_item_id;
  if not found then
    raise exception 'Item not found';
  end if;
end;
$$;

create or replace function public.delete_checklist_item(p_item_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.checklist_items where id = p_item_id;
  if not found then
    raise exception 'Item not found';
  end if;
end;
$$;

-- ---------- FUNCTIONS: trips ----------

-- Start a trip from a checklist: copies all of its items, in order, in one transaction.
create or replace function public.start_trip(p_code text, p_title text, p_author text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_checklist uuid;
  v_trip uuid;
begin
  select id into v_checklist from public.checklists where share_code = p_code;
  if not found then
    raise exception 'Checklist not found';
  end if;

  insert into public.trips (checklist_id, title, created_by_name, updated_by_name)
  values (v_checklist, trim(p_title), clean_name(p_author), clean_name(p_author))
  returning id into v_trip;

  insert into public.trip_items (trip_id, text, created_by_name, updated_by_name)
  select v_trip, ci.text, clean_name(p_author), clean_name(p_author)
    from public.checklist_items ci
   where ci.checklist_id = v_checklist
   order by ci.seq;

  return v_trip;
end;
$$;

create or replace function public.get_trip(p_trip_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  t public.trips;
  v_code text;
begin
  select * into t from public.trips where id = p_trip_id;
  if not found then
    raise exception 'Trip not found';
  end if;

  select c.share_code into v_code from public.checklists c where c.id = t.checklist_id;

  return jsonb_build_object(
    'trip', to_jsonb(t) || jsonb_build_object('checklist_code', v_code),
    'items', coalesce(
      (select jsonb_agg(to_jsonb(i) order by i.seq)
         from public.trip_items i
        where i.trip_id = t.id),
      '[]'::jsonb)
  );
end;
$$;

create or replace function public.rename_trip(p_trip_id uuid, p_title text, p_author text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.trips
     set title = trim(p_title),
         updated_by_name = clean_name(p_author),
         updated_at = now()
   where id = p_trip_id;
  if not found then
    raise exception 'Trip not found';
  end if;
end;
$$;

create or replace function public.delete_trip(p_trip_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.trips where id = p_trip_id;
  if not found then
    raise exception 'Trip not found';
  end if;
end;
$$;

create or replace function public.add_trip_item(p_trip_id uuid, p_text text, p_author text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.trip_items (trip_id, text, created_by_name, updated_by_name)
  select t.id, trim(p_text), clean_name(p_author), clean_name(p_author)
    from public.trips t
   where t.id = p_trip_id;
  if not found then
    raise exception 'Trip not found';
  end if;
end;
$$;

create or replace function public.update_trip_item(p_item_id uuid, p_text text, p_author text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.trip_items
     set text = trim(p_text),
         updated_by_name = clean_name(p_author),
         updated_at = now()
   where id = p_item_id;
  if not found then
    raise exception 'Item not found';
  end if;
end;
$$;

-- Check / uncheck. Stamps who checked it and when; clears both on uncheck.
create or replace function public.set_trip_item_done(p_item_id uuid, p_done boolean, p_author text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.trip_items
     set is_done = p_done,
         done_by_name = case when p_done then clean_name(p_author) else null end,
         done_at      = case when p_done then now() else null end
   where id = p_item_id;
  if not found then
    raise exception 'Item not found';
  end if;
end;
$$;

create or replace function public.delete_trip_item(p_item_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.trip_items where id = p_item_id;
  if not found then
    raise exception 'Item not found';
  end if;
end;
$$;

-- Clear every check in a trip so it can be used again.
create or replace function public.reset_trip(p_trip_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.trip_items
     set is_done = false,
         done_by_name = null,
         done_at = null
   where trip_id = p_trip_id and is_done;
  if not found then
    -- nothing was checked; not an error
    return;
  end if;
end;
$$;

-- ---------- GRANTS: who may call the functions ----------
grant execute on function public.create_checklist(text, text)                    to anon, authenticated;
grant execute on function public.list_my_checklists()                            to anon, authenticated;
grant execute on function public.get_checklist(text)                             to anon, authenticated;
grant execute on function public.rename_checklist(text, text, text)              to anon, authenticated;
grant execute on function public.delete_checklist(text)                          to anon, authenticated;
grant execute on function public.add_checklist_item(text, text, text)            to anon, authenticated;
grant execute on function public.update_checklist_item(uuid, text, text)         to anon, authenticated;
grant execute on function public.delete_checklist_item(uuid)                     to anon, authenticated;
grant execute on function public.start_trip(text, text, text)                    to anon, authenticated;
grant execute on function public.get_trip(uuid)                                  to anon, authenticated;
grant execute on function public.rename_trip(uuid, text, text)                   to anon, authenticated;
grant execute on function public.delete_trip(uuid)                               to anon, authenticated;
grant execute on function public.add_trip_item(uuid, text, text)                 to anon, authenticated;
grant execute on function public.update_trip_item(uuid, text, text)              to anon, authenticated;
grant execute on function public.set_trip_item_done(uuid, boolean, text)         to anon, authenticated;
grant execute on function public.delete_trip_item(uuid)                          to anon, authenticated;
grant execute on function public.reset_trip(uuid)                                to anon, authenticated;

-- ---------- REFRESH API SCHEMA CACHE ----------
-- Tells PostgREST (the Supabase API) to pick up the new tables right away.
notify pgrst, 'reload schema';
