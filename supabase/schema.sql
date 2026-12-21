-- MyExamPrep · Supabase / Postgres schema
-- Run this once in Supabase Dashboard → SQL Editor → New query → Run.
-- The app uses the anon key with row-level security. Each browser has an anonymous
-- device key stored locally and sent as the x-device-key header. Only rows that
-- match that header can be read or written by that device.

create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists public.profiles (
  device_key text primary key,
  fingerprint text,
  ip_hash text,
  username text not null check (char_length(username) between 3 and 18),
  avatar text not null,
  subjects text[] not null check (array_length(subjects, 1) = 4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.learning_logs (
  id uuid primary key,
  device_key text not null references public.profiles(device_key) on delete cascade,
  log_date date not null,
  subject text not null,
  topic text not null,
  learned text not null,
  confidence text not null check (confidence in ('shaky', 'okay', 'solid')),
  created_at timestamptz not null default now()
);

create table if not exists public.topic_attempts (
  id uuid primary key,
  device_key text not null references public.profiles(device_key) on delete cascade,
  attempt_date date not null,
  log_id uuid,
  subject text not null,
  topic text not null,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.exam_attempts (
  id uuid primary key,
  device_key text not null references public.profiles(device_key) on delete cascade,
  attempt_date date not null,
  subjects text[] not null check (array_length(subjects, 1) = 4),
  answers jsonb not null default '[]'::jsonb,
  raw_score integer not null check (raw_score >= 0),
  total integer not null check (total > 0),
  scaled_score integer not null check (scaled_score >= 0),
  per_subject jsonb not null default '[]'::jsonb,
  duration_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_quiz_attempts (
  id uuid primary key,
  device_key text not null references public.profiles(device_key) on delete cascade,
  attempt_date date not null,
  answers jsonb not null default '[]'::jsonb,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  created_at timestamptz not null default now()
);

create index if not exists learning_logs_device_idx on public.learning_logs (device_key, created_at);
create index if not exists topic_attempts_device_idx on public.topic_attempts (device_key, created_at);
create index if not exists exam_attempts_device_idx on public.exam_attempts (device_key, created_at);
create index if not exists daily_quiz_attempts_device_idx on public.daily_quiz_attempts (device_key, created_at);

-- ---------- Helpers ----------
-- Reads the anonymous device key that the app sends with every request.
create or replace function public.request_device_key()
returns text
language sql
stable
security invoker
set search_path = public
as $$
  select nullif(coalesce(current_setting('request.headers', true), '{}')::jsonb ->> 'x-device-key', '')
$$;

-- ---------- Row-level security ----------
alter table public.profiles enable row level security;
alter table public.learning_logs enable row level security;
alter table public.topic_attempts enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.daily_quiz_attempts enable row level security;

drop policy if exists "device owns profile" on public.profiles;
create policy "device owns profile" on public.profiles
  for all to anon, authenticated
  using (device_key = public.request_device_key())
  with check (device_key = public.request_device_key());

drop policy if exists "device owns learning logs" on public.learning_logs;
create policy "device owns learning logs" on public.learning_logs
  for all to anon, authenticated
  using (device_key = public.request_device_key())
  with check (device_key = public.request_device_key());

drop policy if exists "device owns topic attempts" on public.topic_attempts;
create policy "device owns topic attempts" on public.topic_attempts
  for all to anon, authenticated
  using (device_key = public.request_device_key())
  with check (device_key = public.request_device_key());

drop policy if exists "device owns exam attempts" on public.exam_attempts;
create policy "device owns exam attempts" on public.exam_attempts
  for all to anon, authenticated
  using (device_key = public.request_device_key())
  with check (device_key = public.request_device_key());

drop policy if exists "device owns daily quiz attempts" on public.daily_quiz_attempts;
create policy "device owns daily quiz attempts" on public.daily_quiz_attempts
  for all to anon, authenticated
  using (device_key = public.request_device_key())
  with check (device_key = public.request_device_key());

-- ---------- API grants ----------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to anon, authenticated;
grant select, insert, update, delete on public.learning_logs to anon, authenticated;
grant select, insert, update, delete on public.topic_attempts to anon, authenticated;
grant select, insert, update, delete on public.exam_attempts to anon, authenticated;
grant select, insert, update, delete on public.daily_quiz_attempts to anon, authenticated;
grant execute on function public.request_device_key() to anon, authenticated;

-- Note: this is anonymous, device-scoped storage for low-stakes learning records.
-- It does not replace real authentication and must not be used for sensitive data.
