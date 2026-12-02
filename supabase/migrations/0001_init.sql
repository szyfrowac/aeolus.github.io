-- Aeolus site: content, members and blog, with row level security.
-- Run once in the Supabase SQL editor (or `supabase db push`), then run seed.sql.

create extension if not exists citext;

-- ---------------------------------------------------------------------------
-- Members: the admin-made list of who may sign in, with one role each.
--   writer: writes blog posts and submits them for review
--   editor: reviews and publishes posts; manages projects, team, events, sponsors, FAQ
--   admin:  everything an editor can do, plus managing members and roles
-- ---------------------------------------------------------------------------
create table if not exists public.members (
  email citext primary key,
  name text not null default '',
  role text not null default 'writer' check (role in ('admin', 'editor', 'writer')),
  added_by citext,
  created_at timestamptz not null default now()
);

-- Helpers used by every policy. SECURITY DEFINER so they can read members
-- without the caller needing select rights on it.
create or replace function public.current_email() returns citext
language sql stable as $$
  select nullif(auth.jwt() ->> 'email', '')::citext
$$;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m where m.email = public.current_email())
$$;

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m where m.email = public.current_email() and m.role in ('editor', 'admin'))
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m where m.email = public.current_email() and m.role = 'admin')
$$;

alter table public.members enable row level security;

drop policy if exists "members read own row or admin reads all" on public.members;
create policy "members read own row or admin reads all" on public.members
  for select to authenticated
  using (email = public.current_email() or public.is_admin());

drop policy if exists "admins manage members" on public.members;
create policy "admins manage members" on public.members
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Blog posts: writers draft and submit; editors and admins review and publish.
-- ---------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 200),
  summary text not null default '' check (char_length(summary) <= 500),
  category text not null default 'Build log',
  cover_url text,
  body_md text not null default '' check (char_length(body_md) <= 100000),
  author_email citext not null,
  author_name text not null default '',
  status text not null default 'draft' check (status in ('draft', 'submitted', 'published', 'rejected')),
  review_note text,
  featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_status_published_idx on public.posts (status, published_at desc);

alter table public.posts enable row level security;

drop policy if exists "anyone reads published posts" on public.posts;
create policy "anyone reads published posts" on public.posts
  for select to anon, authenticated
  using (status = 'published');

drop policy if exists "authors read own posts, admins read all" on public.posts;
create policy "authors read own posts, admins read all" on public.posts
  for select to authenticated
  using ((public.is_member() and author_email = public.current_email()) or public.is_editor());

drop policy if exists "members create own drafts" on public.posts;
create policy "members create own drafts" on public.posts
  for insert to authenticated
  with check (
    public.is_member()
    and author_email = public.current_email()
    and (status in ('draft', 'submitted') or public.is_editor())
  );

-- Authors may edit their own post until it is published, and may only move it
-- between draft and submitted. Editors and admins may do anything.
drop policy if exists "authors edit own unpublished posts" on public.posts;
create policy "authors edit own unpublished posts" on public.posts
  for update to authenticated
  using (public.is_member() and author_email = public.current_email() and status <> 'published')
  with check (author_email = public.current_email() and status in ('draft', 'submitted') and featured = false);

drop policy if exists "editors edit any post" on public.posts;
create policy "editors edit any post" on public.posts
  for update to authenticated
  using (public.is_editor())
  with check (public.is_editor());

drop policy if exists "authors delete own unpublished, editors any" on public.posts;
create policy "authors delete own unpublished, editors any" on public.posts
  for delete to authenticated
  using ((public.is_member() and author_email = public.current_email() and status <> 'published') or public.is_editor());

-- Authors cannot set review fields or publish dates themselves.
create or replace function public.posts_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  -- Applies to signed-in site users. The SQL editor and seed (no JWT) are trusted.
  if coalesce(auth.jwt() ->> 'role', '') = 'authenticated' and not public.is_editor() then
    new.review_note := case when tg_op = 'UPDATE' then old.review_note else null end;
    new.published_at := case when tg_op = 'UPDATE' then old.published_at else null end;
    new.featured := case when tg_op = 'UPDATE' then old.featured else false end;
  end if;
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end $$;

drop trigger if exists posts_guard on public.posts;
create trigger posts_guard before insert or update on public.posts
  for each row execute function public.posts_guard();

-- ---------------------------------------------------------------------------
-- Club content: public to read, editors and admins manage.
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  codename text not null,
  title text not null,
  year text not null,
  type text not null,
  hero_image text not null default '/aeoluscover.png',
  objective text not null default '',
  summary text not null default '',
  details text[] not null default '{}',
  highlights text[] not null default '{}',
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  dept text not null check (dept in ('Nucleus', 'Mechanical', 'Avionics')),
  cohort text not null,               -- e.g. '2025–26', '2024'
  is_alumni boolean not null default false,
  image text,
  bio text,
  linkedin text,
  github text,
  email text,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.flight_sites (
  id text primary key,
  name text not null,
  region text not null default '',
  lat double precision not null,
  lng double precision not null,
  coords_note text,
  years text not null default '',
  tag text not null default '',
  summary text not null default '',
  slides jsonb not null default '[]'::jsonb,   -- [{caption, year, src?, placeholderNote?}]
  campus_zone jsonb,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  year text not null,
  title text not null,
  body text not null default '',
  tags text[] not null default '{}',
  link_href text,
  link_label text,
  placeholder boolean not null default false,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tier text not null check (tier in ('flagship', 'subsystem', 'ecosystem')),
  logo_url text,
  url text,
  blurb text,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.faq (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['projects', 'team_members', 'flight_sites', 'milestones', 'sponsors', 'faq'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public reads %1$s" on public.%1$I', t);
    execute format('create policy "public reads %1$s" on public.%1$I for select to anon, authenticated using (true)', t);
    execute format('drop policy if exists "editors manage %1$s" on public.%1$I', t);
    execute format('create policy "editors manage %1$s" on public.%1$I for all to authenticated using (public.is_editor()) with check (public.is_editor())', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Image uploads: public bucket. Any member uploads (writers need post covers); editors delete.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Deleting or replacing a file needs read access to it (the bucket is public anyway).
drop policy if exists "members read media" on storage.objects;
create policy "members read media" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and public.is_member());

drop policy if exists "members upload media" on storage.objects;
create policy "members upload media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_member());

drop policy if exists "members update media" on storage.objects;
create policy "members update media" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_member());

drop policy if exists "editors delete media" on storage.objects;
create policy "editors delete media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_editor());

-- An admin can never remove the last admin (so the club cannot lock itself out).
create or replace function public.members_keep_an_admin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'DELETE' and old.role = 'admin')
     or (tg_op = 'UPDATE' and old.role = 'admin' and new.role <> 'admin') then
    if (select count(*) from public.members where role = 'admin') <= 1 then
      raise exception 'Aeolus needs at least one admin. Make someone else an admin first.';
    end if;
  end if;
  return coalesce(new, old);
end $$;

drop trigger if exists members_keep_an_admin on public.members;
create trigger members_keep_an_admin before update or delete on public.members
  for each row execute function public.members_keep_an_admin();
