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
