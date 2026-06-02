create extension if not exists pgcrypto;

do $$
begin
  create type public.prospect_status as enum ('new', 'drafted', 'approved', 'sent');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.generated_email_status as enum ('draft', 'approved', 'sent');
exception
  when duplicate_object then null;
end
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.prospects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) > 0),
  company text not null check (char_length(btrim(company)) > 0),
  email text not null check (char_length(btrim(email)) > 0),
  website text,
  notes text,
  status public.prospect_status not null default 'new',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists prospects_email_unique_idx
  on public.prospects (lower(btrim(email)));

create index if not exists prospects_user_id_created_at_idx
  on public.prospects (user_id, created_at desc);

create table if not exists public.generated_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  prospect_id uuid not null references public.prospects(id) on delete cascade,
  subject text not null check (char_length(btrim(subject)) > 0),
  body text not null check (char_length(btrim(body)) > 0),
  status public.generated_email_status not null default 'draft',
  approved_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists generated_emails_user_id_created_at_idx
  on public.generated_emails (user_id, created_at desc);

create index if not exists generated_emails_prospect_id_idx
  on public.generated_emails (prospect_id);

create table if not exists public.sent_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  prospect_id uuid not null references public.prospects(id) on delete restrict,
  generated_email_id uuid not null unique references public.generated_emails(id) on delete restrict,
  recipient_email text not null check (char_length(btrim(recipient_email)) > 0),
  subject text not null check (char_length(btrim(subject)) > 0),
  body text not null check (char_length(btrim(body)) > 0),
  gmail_message_id text not null unique,
  sent_at timestamptz not null default timezone('utc', now())
);

create index if not exists sent_emails_user_id_sent_at_idx
  on public.sent_emails (user_id, sent_at desc);

create table if not exists public.daily_send_counts (
  user_id uuid not null references auth.users(id) on delete cascade,
  send_date date not null,
  send_count integer not null default 0 check (send_count between 0 and 5),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, send_date)
);

create table if not exists public.gmail_connections (
  user_id uuid primary key references auth.users(id) on delete cascade,
  connected_email text not null check (lower(btrim(connected_email)) = 'james@nudge5.net'),
  encrypted_refresh_token text not null,
  scopes text[] not null default array['https://www.googleapis.com/auth/gmail.send']::text[],
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (scopes = array['https://www.googleapis.com/auth/gmail.send']::text[])
);

drop trigger if exists prospects_set_updated_at on public.prospects;
create trigger prospects_set_updated_at
  before update on public.prospects
  for each row execute function public.set_updated_at();

drop trigger if exists generated_emails_set_updated_at on public.generated_emails;
create trigger generated_emails_set_updated_at
  before update on public.generated_emails
  for each row execute function public.set_updated_at();

drop trigger if exists gmail_connections_set_updated_at on public.gmail_connections;
create trigger gmail_connections_set_updated_at
  before update on public.gmail_connections
  for each row execute function public.set_updated_at();

alter table public.prospects enable row level security;
alter table public.generated_emails enable row level security;
alter table public.sent_emails enable row level security;
alter table public.daily_send_counts enable row level security;
alter table public.gmail_connections enable row level security;

drop policy if exists "Users can view their own prospects" on public.prospects;
create policy "Users can view their own prospects"
  on public.prospects for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own prospects" on public.prospects;
create policy "Users can create their own prospects"
  on public.prospects for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own prospects" on public.prospects;
create policy "Users can update their own prospects"
  on public.prospects for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can view their own generated emails" on public.generated_emails;
create policy "Users can view their own generated emails"
  on public.generated_emails for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own generated emails" on public.generated_emails;
create policy "Users can create their own generated emails"
  on public.generated_emails for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own generated emails" on public.generated_emails;
create policy "Users can update their own generated emails"
  on public.generated_emails for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can view their own sent emails" on public.sent_emails;
create policy "Users can view their own sent emails"
  on public.sent_emails for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can view their own daily send counts" on public.daily_send_counts;
create policy "Users can view their own daily send counts"
  on public.daily_send_counts for select
  to authenticated
  using ((select auth.uid()) = user_id);

grant usage on schema public to authenticated;
grant select, insert, update on public.prospects to authenticated;
grant select, insert, update on public.generated_emails to authenticated;
grant select on public.sent_emails to authenticated;
grant select on public.daily_send_counts to authenticated;

revoke all on public.gmail_connections from anon, authenticated;
grant all on public.gmail_connections to service_role;
