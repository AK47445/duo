-- Breachmeter database schema.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

-- One row per user holding their saved Breachmeter data
-- (assessment answers, score history, company profile, risk register, activity log).
create table if not exists public.workspaces (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint workspaces_data_size check (pg_column_size(data) < 512000)
);

-- Row-level security: a signed-in user can only see and change their own row.
alter table public.workspaces enable row level security;

drop policy if exists "Users read their own workspace" on public.workspaces;
create policy "Users read their own workspace"
  on public.workspaces for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users create their own workspace" on public.workspaces;
create policy "Users create their own workspace"
  on public.workspaces for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update their own workspace" on public.workspaces;
create policy "Users update their own workspace"
  on public.workspaces for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete their own workspace" on public.workspaces;
create policy "Users delete their own workspace"
  on public.workspaces for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Multiple companies per account, for a consultant or MSP tracking several clients under one
-- login. Same jsonb shape as `workspaces` above. On first sign-in after this table exists, the
-- app copies that single legacy row in as the first company (see lib/companyWorkspaces.ts).
create table if not exists public.company_workspaces (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users (id) on delete cascade,
  name       text not null default 'My company',
  data       jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint company_workspaces_data_size check (pg_column_size(data) < 512000)
);

create index if not exists company_workspaces_owner_idx on public.company_workspaces (owner_id);

alter table public.company_workspaces enable row level security;

drop policy if exists "Users read their own companies" on public.company_workspaces;
create policy "Users read their own companies"
  on public.company_workspaces for select
  to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Users create their own companies" on public.company_workspaces;
create policy "Users create their own companies"
  on public.company_workspaces for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Users update their own companies" on public.company_workspaces;
create policy "Users update their own companies"
  on public.company_workspaces for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Users delete their own companies" on public.company_workspaces;
create policy "Users delete their own companies"
  on public.company_workspaces for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

-- Optional: weekly email when a company's security score drops. Needs the `weekly-score-alert`
-- edge function deployed (see supabase/functions/weekly-score-alert) and the pg_cron + pg_net
-- extensions, which Supabase projects can turn on under Database -> Extensions. Replace
-- <project-ref> and <anon-key> below, then run this once.
--
-- select cron.schedule(
--   'weekly-score-alert',
--   '0 13 * * 1', -- Mondays at 13:00 UTC
--   $$
--   select net.http_post(
--     url := 'https://<project-ref>.supabase.co/functions/v1/weekly-score-alert',
--     headers := jsonb_build_object('Authorization', 'Bearer <anon-key>', 'Content-Type', 'application/json')
--   );
--   $$
-- );
