-- Ancestor Atlas: initial user-account schema for Supabase (Postgres, eu-west-2).
-- Run in the Supabase SQL Editor when setting up a new project (see docs/accounts.md).
--
-- Principles:
--   * Atlas data stays static (public/data/ + S3); only user-specific records live here.
--   * Every user table references auth.users(id) with ON DELETE CASCADE so deleting an
--     account removes all personal data cleanly.
--   * Row-Level Security (RLS) is enabled on every table. Browsers only ever read/write
--     their own rows; sent_notifications is restricted to the server-side service role.

-- ---------------------------------------------------------------------------
-- Schema usage for API roles
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Shared trigger helper: keep updated_at current on row edits
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles: one row per account, auto-created on signup
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  -- Stable opaque token for one-click email unsubscribe links (no login required).
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  -- Synced globe/display preferences (basemap, paleo, geography, routes, geneFlow, dna, etc.).
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on public.profiles from anon;
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;

-- ---------------------------------------------------------------------------
-- Favourites: saved entities, tours, or news stories (visible only when signed in)
-- ---------------------------------------------------------------------------
create table if not exists public.favourites (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('entity', 'tour', 'news')),
  item_id text not null check (length(item_id) > 0 and length(item_id) <= 200),
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

create index if not exists favourites_user_created_idx
  on public.favourites (user_id, created_at desc);

alter table public.favourites enable row level security;

drop policy if exists "Users can view own favourites" on public.favourites;
create policy "Users can view own favourites"
  on public.favourites for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add own favourites" on public.favourites;
create policy "Users can add own favourites"
  on public.favourites for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can remove own favourites" on public.favourites;
create policy "Users can remove own favourites"
  on public.favourites for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.favourites from anon;
grant select, insert, delete on public.favourites to authenticated;
grant all on public.favourites to service_role;

-- ---------------------------------------------------------------------------
-- News subscriptions: topics (matching src/news/types.ts NewsTopic) & entities
-- ---------------------------------------------------------------------------
create table if not exists public.news_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  topics text[] not null default '{}'
    check (topics <@ array['hominins', 'dna', 'cultures', 'civilizations', 'methods']::text[]),
  entity_ids text[] not null default '{}'
    check (coalesce(array_length(entity_ids, 1), 0) <= 200),
  include_favourites boolean not null default false,
  cadence text not null default 'weekly'
    check (cadence in ('daily', 'weekly', 'off')),
  last_notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_subscriptions_active_idx
  on public.news_subscriptions (cadence)
  where cadence <> 'off';

drop trigger if exists news_subscriptions_set_updated_at on public.news_subscriptions;
create trigger news_subscriptions_set_updated_at
  before update on public.news_subscriptions
  for each row execute function public.set_updated_at();

alter table public.news_subscriptions enable row level security;

drop policy if exists "Users can view own news subscriptions" on public.news_subscriptions;
create policy "Users can view own news subscriptions"
  on public.news_subscriptions for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create own news subscriptions" on public.news_subscriptions;
create policy "Users can create own news subscriptions"
  on public.news_subscriptions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own news subscriptions" on public.news_subscriptions;
create policy "Users can update own news subscriptions"
  on public.news_subscriptions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own news subscriptions" on public.news_subscriptions;
create policy "Users can delete own news subscriptions"
  on public.news_subscriptions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.news_subscriptions from anon;
grant select, insert, update, delete on public.news_subscriptions to authenticated;
grant all on public.news_subscriptions to service_role;

-- ---------------------------------------------------------------------------
-- Tour progress: remember the last stop reached and completed tours
-- ---------------------------------------------------------------------------
create table if not exists public.tour_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  tour_id text not null check (length(tour_id) > 0 and length(tour_id) <= 100),
  stop_index integer not null default 0 check (stop_index >= 0),
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, tour_id)
);

drop trigger if exists tour_progress_set_updated_at on public.tour_progress;
create trigger tour_progress_set_updated_at
  before update on public.tour_progress
  for each row execute function public.set_updated_at();

alter table public.tour_progress enable row level security;

drop policy if exists "Users can view own tour progress" on public.tour_progress;
create policy "Users can view own tour progress"
  on public.tour_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create own tour progress" on public.tour_progress;
create policy "Users can create own tour progress"
  on public.tour_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own tour progress" on public.tour_progress;
create policy "Users can update own tour progress"
  on public.tour_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own tour progress" on public.tour_progress;
create policy "Users can delete own tour progress"
  on public.tour_progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.tour_progress from anon;
grant select, insert, update, delete on public.tour_progress to authenticated;
grant all on public.tour_progress to service_role;

-- ---------------------------------------------------------------------------
-- Sent notifications: deduplication log (server-side service role only)
-- ---------------------------------------------------------------------------
create table if not exists public.sent_notifications (
  user_id uuid not null references auth.users(id) on delete cascade,
  story_id text not null check (length(story_id) > 0 and length(story_id) <= 200),
  sent_at timestamptz not null default now(),
  primary key (user_id, story_id)
);

alter table public.sent_notifications enable row level security;

-- No anon/authenticated policies: only the server-side service role (e.g. nightly
-- news notifier) can read or insert rows here.
revoke all on public.sent_notifications from anon, authenticated;
grant all on public.sent_notifications to service_role;
