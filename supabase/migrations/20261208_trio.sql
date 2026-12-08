-- Migration: add synced settings, favourite-based news alerts, and tour progress.
-- Safe to run multiple times (idempotent) on an existing Ancestor Atlas Supabase DB.

alter table public.profiles
  add column if not exists settings jsonb not null default '{}'::jsonb;

alter table public.news_subscriptions
  add column if not exists include_favourites boolean not null default false;

alter table public.news_subscriptions
  alter column cadence set default 'weekly';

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
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own tour progress" on public.tour_progress;
create policy "Users can delete own tour progress"
  on public.tour_progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.tour_progress from anon;
grant select, insert, update, delete on public.tour_progress to authenticated;
grant all on public.tour_progress to service_role;
