-- Join-form applications. Anyone can submit; only admins can read or manage them.
-- Run once in the Supabase SQL editor after 0001_init.sql.

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  id_number text not null check (char_length(id_number) between 1 and 40),
  email citext not null check (char_length(email) <= 200 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  team text not null check (char_length(team) between 1 and 60),
  why_join text not null check (char_length(why_join) between 1 and 4000),
  projects_worked_on text not null check (char_length(projects_worked_on) between 1 and 4000),
  github_link text check (char_length(github_link) <= 300),
  status text not null default 'new' check (status in ('new', 'reviewing', 'accepted', 'declined')),
  admin_note text check (char_length(admin_note) <= 4000),
  reviewed_by citext,
  updated_at timestamptz not null default now()
);
create index if not exists applications_created_idx on public.applications (created_at desc);

alter table public.applications enable row level security;

-- Public can submit, but cannot set review fields and cannot read anything back.
drop policy if exists "anyone submits an application" on public.applications;
create policy "anyone submits an application" on public.applications
  for insert to anon, authenticated
  with check (status = 'new' and admin_note is null and reviewed_by is null);

drop policy if exists "admins read applications" on public.applications;
create policy "admins read applications" on public.applications
  for select to authenticated
  using (public.is_admin());

drop policy if exists "admins update applications" on public.applications;
create policy "admins update applications" on public.applications
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins delete applications" on public.applications;
create policy "admins delete applications" on public.applications
  for delete to authenticated
  using (public.is_admin());

-- Submitters cannot backdate or pick their own id; reviews are stamped.
create or replace function public.applications_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.id := gen_random_uuid();
    new.created_at := now();
  else
    new.created_at := old.created_at;
    new.reviewed_by := public.current_email();
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists applications_guard on public.applications;
create trigger applications_guard before insert or update on public.applications
  for each row execute function public.applications_guard();
