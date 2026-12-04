-- Supabase schema for portfolio contact form + Supabase Auth dashboard.
-- Run this single file in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- Who may use the admin dashboard. Being signed in is NOT enough: anyone can
-- create an account through Supabase Auth when sign-ups are on, so every
-- private policy below checks this list through public.is_admin().
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

insert into public.admin_users (user_id)
select id from auth.users where lower(email) = 'h.abouminyar@gmail.com'
on conflict (user_id) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Public digital business card data. This is deliberately separate from the
-- portfolio UI: both properties can read the same profile record without
-- duplicating personal/contact information in their front-end source code.
create table if not exists public.public_profile (
  id text primary key default 'primary' check (id = 'primary'),
  full_name text not null,
  headline text not null,
  bio text not null,
  website_url text not null,
  email text not null,
  phone text not null,
  whatsapp_url text not null,
  location text,
  links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.public_profile (id, full_name, headline, bio, website_url, email, phone, whatsapp_url, location, links)
values (
  'primary', 'Hasan Abouminyar', 'Full-Stack Software Engineer',
  'أصمّم وأطوّر منصات الويب وتطبيقات الموبايل ومنظومات ERP للمؤسسات الحكومية والشركات الخاصة — من الفكرة الأولى حتى منتج يعمل ويستخدمه الناس كل يوم.',
  'https://abouminyar.ly', 'h.abouminyar@gmail.com', '+218 92 421 4929', 'https://wa.me/218924214929', 'Libya',
  '[{"label":"الموقع الرسمي","url":"https://abouminyar.ly","kind":"website","featured":true},{"label":"LinkedIn","url":"https://www.linkedin.com/in/hasan-abouminyar-8b552b248/","kind":"linkedin","featured":true},{"label":"GitHub","url":"https://github.com/Hasan-AbouMinyar","kind":"github","featured":true},{"label":"Instagram","url":"https://www.instagram.com/_.abouminyar._/","kind":"instagram","featured":false},{"label":"Facebook","url":"https://www.facebook.com/abouminyar/","kind":"facebook","featured":false},{"label":"TikTok","url":"https://www.tiktok.com/@abouminyar","kind":"tiktok","featured":false},{"label":"YouTube","url":"https://www.youtube.com/@abouminyar","kind":"youtube","featured":false},{"label":"Snapchat","url":"https://snapchat.com/t/nMh6n7My","kind":"snapchat","featured":false}]'::jsonb
)
on conflict (id) do nothing;

-- Keep existing installations in sync with the newly added Snapchat link.
update public.public_profile
set links = links || '[{"label":"Snapchat","url":"https://snapchat.com/t/nMh6n7My","kind":"snapchat","featured":false}]'::jsonb,
    updated_at = now()
where id = 'primary'
  and not exists (
    select 1
    from jsonb_array_elements(links) as link
    where link->>'url' = 'https://snapchat.com/t/nMh6n7My'
  );

alter table public.public_profile enable row level security;
drop policy if exists "public_profile_select_public" on public.public_profile;
create policy "public_profile_select_public" on public.public_profile
for select to anon, authenticated using (true);
grant select on public.public_profile to anon, authenticated;

drop policy if exists "public_profile_update_authenticated" on public.public_profile;
create policy "public_profile_update_authenticated" on public.public_profile
for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant update on public.public_profile to authenticated;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  email text not null check (
    char_length(email) <= 180
    and email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
  ),
  subject text not null check (char_length(btrim(subject)) between 3 and 180),
  message text not null check (char_length(btrim(message)) between 10 and 4000),
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  source text not null default 'portfolio',
  user_agent text,
  client_fingerprint text,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  archived_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.contact_messages
  add column if not exists client_fingerprint text;

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

create index if not exists contact_messages_status_idx
  on public.contact_messages (status);

-- The insert trigger below counts recent messages per email and per client
-- three times for every new message; these keep those checks to an index
-- lookup instead of a scan of the whole table.
create index if not exists contact_messages_email_recent_idx
  on public.contact_messages (lower(email), created_at desc);

create index if not exists contact_messages_fingerprint_recent_idx
  on public.contact_messages (client_fingerprint, created_at desc)
  where client_fingerprint is not null;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_contact_messages_updated_at on public.contact_messages;
create trigger set_contact_messages_updated_at
before update on public.contact_messages
for each row execute function public.set_updated_at();

create or replace function public.validate_contact_message()
returns trigger
language plpgsql
as $$
declare
  text_content text;
  email_count integer;
  fingerprint_count integer;
  duplicate_count integer;
begin
  new.name = btrim(new.name);
  new.email = lower(btrim(new.email));
  new.subject = btrim(new.subject);
  new.message = btrim(new.message);
  new.source = coalesce(nullif(btrim(new.source), ''), 'portfolio');
  new.user_agent = nullif(left(coalesce(new.user_agent, ''), 500), '');
  new.client_fingerprint = nullif(left(coalesce(new.client_fingerprint, ''), 120), '');

  text_content = lower(concat_ws(' ', new.name, new.subject, new.message));

  if text_content ~ '(<[^>]+>|javascript:|vbscript:|data:text/html|onerror[[:space:]]*=|onload[[:space:]]*=|onclick[[:space:]]*=|<script|</script)' then
    raise exception 'blocked_unsafe_content' using errcode = 'P0001';
  end if;

  if text_content ~ '(https?://|www\.|[a-z0-9.-]+\.(com|net|org|io|co|ly|ru|cn|xyz|top|info|biz|online|site|shop)(/|[[:space:]]|$))' then
    raise exception 'blocked_links' using errcode = 'P0001';
  end if;

  if new.message ~ '(.)\1{13,}' then
    raise exception 'blocked_repetition' using errcode = 'P0001';
  end if;

  select count(*)
    into duplicate_count
    from public.contact_messages
   where lower(email) = new.email
     and lower(subject) = lower(new.subject)
     and lower(message) = lower(new.message)
     and created_at > now() - interval '24 hours';

  if duplicate_count > 0 then
    raise exception 'duplicate_message' using errcode = 'P0001';
  end if;

  select count(*)
    into email_count
    from public.contact_messages
   where lower(email) = new.email
     and created_at > now() - interval '30 minutes';

  if email_count >= 2 then
    raise exception 'rate_limited_email' using errcode = 'P0001';
  end if;

  if new.client_fingerprint is not null then
    select count(*)
      into fingerprint_count
      from public.contact_messages
     where client_fingerprint = new.client_fingerprint
       and created_at > now() - interval '10 minutes';

    if fingerprint_count >= 3 then
      raise exception 'rate_limited_client' using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists validate_contact_messages_before_insert on public.contact_messages;
create trigger validate_contact_messages_before_insert
before insert on public.contact_messages
for each row execute function public.validate_contact_message();

alter table public.contact_messages enable row level security;

drop policy if exists "contact_messages_insert_public" on public.contact_messages;
create policy "contact_messages_insert_public"
on public.contact_messages
for insert
to anon, authenticated
with check (true);

drop policy if exists "contact_messages_select_authenticated" on public.contact_messages;
create policy "contact_messages_select_authenticated"
on public.contact_messages
for select
to authenticated
using ((select public.is_admin()));

drop policy if exists "contact_messages_update_authenticated" on public.contact_messages;
create policy "contact_messages_update_authenticated"
on public.contact_messages
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "contact_messages_delete_authenticated" on public.contact_messages;
create policy "contact_messages_delete_authenticated"
on public.contact_messages
for delete
to authenticated
using ((select public.is_admin()));

grant usage on schema public to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

-- Realtime interactive sticky notes wall.
create table if not exists public.guestbook_notes (
  id uuid primary key default gen_random_uuid(),
  content text not null check (char_length(btrim(content)) between 1 and 100),
  color text not null default '#FEF08A' check (color in ('#FEF08A', '#FBCFE8', '#BFDBFE', '#BBF7D0')),
  x_position double precision not null default 24,
  y_position double precision not null default 24,
  created_at timestamptz not null default now()
);

create index if not exists guestbook_notes_created_at_idx
  on public.guestbook_notes (created_at asc);

alter table public.guestbook_notes enable row level security;

drop policy if exists "guestbook_notes_select_public" on public.guestbook_notes;
create policy "guestbook_notes_select_public"
on public.guestbook_notes
for select
to anon, authenticated
using (true);

drop policy if exists "guestbook_notes_insert_public" on public.guestbook_notes;
create policy "guestbook_notes_insert_public"
on public.guestbook_notes
for insert
to anon, authenticated
with check (
  char_length(btrim(content)) between 1 and 100
  and color in ('#FEF08A', '#FBCFE8', '#BFDBFE', '#BBF7D0')
);

drop policy if exists "guestbook_notes_update_position_public" on public.guestbook_notes;
create policy "guestbook_notes_update_position_public"
on public.guestbook_notes
for update
to anon, authenticated
using (true)
with check (true);

grant select, insert on public.guestbook_notes to anon, authenticated;
grant update (x_position, y_position) on public.guestbook_notes to anon, authenticated;

do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) and not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'guestbook_notes'
  ) then
    execute 'alter publication supabase_realtime add table public.guestbook_notes';
  end if;
end;
$$;

-- ───────────────────────────────────────────────────────────────────────────
-- Private projects registry (admin dashboard only).
-- Each row belongs to the signed-in owner; nobody else (and never anon) can
-- read or change it.
create table if not exists public.admin_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  github_url text check (
    github_url is null
    or github_url ~* '^https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$'
  ),
  description text check (description is null or char_length(description) <= 2000),
  local_path text check (local_path is null or char_length(local_path) <= 500),
  logo_path text check (logo_path is null or char_length(logo_path) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists admin_projects_owner_created_idx
  on public.admin_projects (owner_id, created_at desc);

-- One project can span several repositories (e.g. backend + frontend).
-- github_url stays the main repo (logo fallback, README); extra_repos holds
-- the rest as canonical https://github.com/owner/repo URLs.
alter table public.admin_projects
  add column if not exists extra_repos text[] not null default '{}';

alter table public.admin_projects
  drop constraint if exists admin_projects_extra_repos_check;
alter table public.admin_projects
  add constraint admin_projects_extra_repos_check check (
    cardinality(extra_repos) <= 20
    and array_to_string(extra_repos, ' ') ~* '^(https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+( |$))*$'
  );

drop trigger if exists set_admin_projects_updated_at on public.admin_projects;
create trigger set_admin_projects_updated_at
before update on public.admin_projects
for each row execute function public.set_updated_at();

alter table public.admin_projects enable row level security;

-- (select auth.uid()) is evaluated once per statement; a bare auth.uid() is
-- re-evaluated for every row the policy checks.
drop policy if exists "admin_projects_owner_select" on public.admin_projects;
create policy "admin_projects_owner_select" on public.admin_projects
for select to authenticated using (owner_id = (select auth.uid()) and (select public.is_admin()));

drop policy if exists "admin_projects_owner_insert" on public.admin_projects;
create policy "admin_projects_owner_insert" on public.admin_projects
for insert to authenticated with check (owner_id = (select auth.uid()) and (select public.is_admin()));

drop policy if exists "admin_projects_owner_update" on public.admin_projects;
create policy "admin_projects_owner_update" on public.admin_projects
for update to authenticated using (owner_id = (select auth.uid()) and (select public.is_admin())) with check (owner_id = (select auth.uid()) and (select public.is_admin()));

drop policy if exists "admin_projects_owner_delete" on public.admin_projects;
create policy "admin_projects_owner_delete" on public.admin_projects
for delete to authenticated using (owner_id = (select auth.uid()) and (select public.is_admin()));

revoke all on public.admin_projects from anon;
grant select, insert, update, delete on public.admin_projects to authenticated;

-- Private bucket for project logos (≤ 1 MB images). Files live under
-- "<owner uid>/<project id>/…" and are served to the dashboard through
-- short-lived signed URLs only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-logos', 'project-logos', false, 1048576,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "project_logos_owner_select" on storage.objects;
create policy "project_logos_owner_select" on storage.objects
for select to authenticated
using (bucket_id = 'project-logos' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_admin()));

drop policy if exists "project_logos_owner_insert" on storage.objects;
create policy "project_logos_owner_insert" on storage.objects
for insert to authenticated
with check (bucket_id = 'project-logos' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_admin()));

drop policy if exists "project_logos_owner_update" on storage.objects;
create policy "project_logos_owner_update" on storage.objects
for update to authenticated
using (bucket_id = 'project-logos' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_admin()))
with check (bucket_id = 'project-logos' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_admin()));

drop policy if exists "project_logos_owner_delete" on storage.objects;
create policy "project_logos_owner_delete" on storage.objects
for delete to authenticated
using (bucket_id = 'project-logos' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_admin()));
