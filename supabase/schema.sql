-- Run once in a Supabase SQL Editor on a project you control. Safe to reapply.
begin;
create table if not exists public.atelier_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  generation uuid not null,
  document jsonb not null check (jsonb_typeof(document) = 'object' and document @> '{"v":1}')
);
alter table public.atelier_profiles enable row level security;
alter table public.atelier_profiles force row level security;
revoke all on public.atelier_profiles from public, anon, authenticated;
grant select, insert, update on public.atelier_profiles to authenticated;
drop policy if exists atelier_owner on public.atelier_profiles;
create policy atelier_owner on public.atelier_profiles
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
-- Wipes retain a blank record with new generation UUID. Disable hard deletion
-- by clients to avoid a stale device recreating the previous generation.
commit;
