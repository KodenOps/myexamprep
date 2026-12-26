-- MyExamPrep · Supabase / Postgres schema
-- Run this once in Supabase Dashboard → SQL Editor → New query → Run.
-- Run it again after schema updates. The statements are safe to repeat.
--
-- Accounts log in with a username and a 6-digit PIN. The app sends the session
-- token in the x-session-token header. Row-level security keeps each account to
-- its own rows. The PIN is stored only as a bcrypt hash and is never sent to
-- the browser. The login screen keeps the session token in sessionStorage; it
-- clears when the browser tab closes. No user data is kept in browser storage.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- Old versions keyed data by a browser device key. Those rows have no PIN, so
-- they cannot be used with login. This block removes them once, then never runs again.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'device_key'
  ) then
    drop table if exists public.flashcard_sessions cascade;
    drop table if exists public.daily_quiz_attempts cascade;
    drop table if exists public.exam_attempts cascade;
    drop table if exists public.topic_attempts cascade;
    drop table if exists public.learning_logs cascade;
    drop table if exists public.profiles cascade;
  end if;
end $$;

drop function if exists public.request_device_key();

-- ---------- Tables ----------
create table if not exists public.profiles (
  username_key text primary key check (username_key ~ '^[a-z0-9_]{3,18}$'),
  username text not null check (char_length(username) between 3 and 18),
  pin_hash text not null,
  avatar text not null,
  subjects text[] not null check (array_length(subjects, 1) = 4),
  role text not null default 'learner' check (role in ('learner', 'admin')),
  theme text check (theme in ('light', 'dark')),
  install_prompt_dismissed boolean not null default false,
  quiz_prompt_date date,
  flashcards_answered integer not null default 0 check (flashcards_answered >= 0),
  flashcards_high_score integer not null default 0 check (flashcards_high_score >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists role text not null default 'learner';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('learner', 'admin'));

create table if not exists public.sessions (
  token_hash text primary key,
  username_key text not null references public.profiles(username_key) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists public.learning_logs (
  id uuid primary key,
  username_key text not null references public.profiles(username_key) on delete cascade,
  log_date date not null,
  subject text not null,
  topic text not null,
  learned text not null,
  confidence text not null check (confidence in ('shaky', 'okay', 'solid')),
  created_at timestamptz not null default now()
);

create table if not exists public.topic_attempts (
  id uuid primary key,
  username_key text not null references public.profiles(username_key) on delete cascade,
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
  username_key text not null references public.profiles(username_key) on delete cascade,
  attempt_date date not null,
  subjects text[] not null check (array_length(subjects, 1) in (1, 4)),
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
  username_key text not null references public.profiles(username_key) on delete cascade,
  attempt_date date not null,
  answers jsonb not null default '[]'::jsonb,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.flashcard_sessions (
  id uuid primary key,
  username_key text not null references public.profiles(username_key) on delete cascade,
  session_date date not null,
  subjects text[] not null check (array_length(subjects, 1) >= 1),
  label text not null,
  score integer not null check (score >= 0),
  answered integer not null check (answered >= 0),
  duration_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

-- Allow one-subject mock attempts after older installs already created the table.
alter table public.exam_attempts drop constraint if exists exam_attempts_subjects_check;
alter table public.exam_attempts
  add constraint exam_attempts_subjects_check check (array_length(subjects, 1) in (1, 4));

create table if not exists public.activity_events (
  id uuid primary key,
  username_key text not null references public.profiles(username_key) on delete cascade,
  event_type text not null check (char_length(event_type) between 2 and 60),
  summary text not null check (char_length(summary) <= 500),
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists sessions_username_idx on public.sessions (username_key);
create index if not exists learning_logs_account_idx on public.learning_logs (username_key, created_at);
create index if not exists topic_attempts_account_idx on public.topic_attempts (username_key, created_at);
create index if not exists exam_attempts_account_idx on public.exam_attempts (username_key, created_at);
create index if not exists daily_quiz_attempts_account_idx on public.daily_quiz_attempts (username_key, created_at);
create index if not exists flashcard_sessions_account_idx on public.flashcard_sessions (username_key, created_at);
create index if not exists activity_events_account_idx on public.activity_events (username_key, created_at desc);
create index if not exists activity_events_created_idx on public.activity_events (created_at desc);

-- ---------- Account functions ----------
-- Creates a new account and returns a new session token. Run as the definer so
-- the client can never read or write the PIN hash directly.
create or replace function public.sign_up(
  p_username text,
  p_pin text,
  p_avatar text,
  p_subjects text[]
)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_display text := btrim(coalesce(p_username, ''));
  v_key text := lower(v_display);
  v_token text;
begin
  if v_key !~ '^[a-z0-9_]{3,18}$' then
    raise exception 'Use 3 to 18 letters, numbers or underscores for your username.';
  end if;
  if coalesce(p_pin, '') !~ '^[0-9]{6}$' then
    raise exception 'Your PIN must be exactly 6 digits.';
  end if;
  if p_subjects is null or coalesce(array_length(p_subjects, 1), 0) <> 4 or p_subjects[1] <> 'english' then
    raise exception 'Pick 4 subjects, with English first.';
  end if;
  if exists (select 1 from public.profiles where username_key = v_key) then
    raise exception 'That username is already taken. Try another one or log in.';
  end if;

  insert into public.profiles (username_key, username, pin_hash, avatar, subjects)
  values (v_key, v_display, crypt(p_pin, gen_salt('bf')), p_avatar, p_subjects);

  v_token := encode(gen_random_bytes(32), 'hex');
  insert into public.sessions (token_hash, username_key, expires_at)
  values (encode(digest(v_token, 'sha256'), 'hex'), v_key, now() + interval '90 days');

  insert into public.activity_events (id, username_key, event_type, summary, detail)
  values (
    gen_random_uuid(),
    v_key,
    'account_created',
    'Created account with ' || array_to_string(p_subjects, ', '),
    jsonb_build_object('subjects', p_subjects, 'avatar', p_avatar)
  );

  return v_token;
end;
$$;

-- Checks the username and PIN, then returns a new session token.
create or replace function public.log_in(p_username text, p_pin text)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_key text := lower(btrim(coalesce(p_username, '')));
  v_hash text;
  v_token text;
begin
  select pin_hash into v_hash from public.profiles where username_key = v_key;

  if v_hash is null or crypt(coalesce(p_pin, ''), v_hash) <> v_hash then
    raise exception 'Wrong username or PIN.';
  end if;

  delete from public.sessions where expires_at <= now();

  v_token := encode(gen_random_bytes(32), 'hex');
  insert into public.sessions (token_hash, username_key, expires_at)
  values (encode(digest(v_token, 'sha256'), 'hex'), v_key, now() + interval '90 days');

  insert into public.activity_events (id, username_key, event_type, summary, detail)
  values (gen_random_uuid(), v_key, 'login', 'Logged in', jsonb_build_object('method', 'username_pin'));

  return v_token;
end;
$$;

create or replace function public.log_out(p_token text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text := encode(digest(coalesce(p_token, ''), 'sha256'), 'hex');
  v_key text;
begin
  select username_key into v_key from public.sessions where token_hash = v_hash;
  if v_key is not null then
    insert into public.activity_events (id, username_key, event_type, summary, detail)
    values (gen_random_uuid(), v_key, 'logout', 'Logged out', '{}'::jsonb);
  end if;
  delete from public.sessions where token_hash = v_hash;
end;
$$;

-- Reads the account key for the x-session-token header sent by the app.
create or replace function public.request_session_profile()
returns text
language sql
stable
security definer
set search_path = public, extensions
as $$
  select s.username_key
  from public.sessions s
  where s.token_hash = encode(
      digest(
        nullif(coalesce(current_setting('request.headers', true), '{}')::jsonb ->> 'x-session-token', ''),
        'sha256'
      ),
      'hex'
    )
    and s.expires_at > now()
  limit 1
$$;

-- True when the current session belongs to an admin account.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from public.profiles p
    where p.username_key = public.request_session_profile()
      and p.role = 'admin'
  );
$$;

-- True while no account has the admin role yet. The first account can claim it.
create or replace function public.admin_bootstrap_state()
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select not exists (select 1 from public.profiles where role = 'admin');
$$;

-- Promote the logged-in account to admin when no admin exists yet.
create or replace function public.claim_admin()
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_key text := public.request_session_profile();
  v_has_admin boolean;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;

  select exists (select 1 from public.profiles where role = 'admin') into v_has_admin;
  if v_has_admin then
    select role = 'admin' into v_has_admin from public.profiles where username_key = v_key;
    if not coalesce(v_has_admin, false) then
      raise exception 'An admin already exists.';
    end if;
    return true;
  end if;

  update public.profiles set role = 'admin', updated_at = now() where username_key = v_key;
  insert into public.activity_events (id, username_key, event_type, summary, detail)
  values (gen_random_uuid(), v_key, 'admin_claimed', 'Claimed the first admin role', '{}'::jsonb);
  return true;
end;
$$;

-- Returns every account record the admin panel needs, without PIN or session hashes.
create or replace function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_payload jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin access only.' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'generatedAt', now(),
    'stats', jsonb_build_object(
      'learners', (select count(*) from public.profiles where role = 'learner'),
      'admins', (select count(*) from public.profiles where role = 'admin'),
      'activeSessions', (select count(*) from public.sessions where expires_at > now()),
      'eventsToday', (select count(*) from public.activity_events where created_at >= date_trunc('day', now()))
    ),
    'profiles', coalesce((
      select jsonb_agg(to_jsonb(p) order by p."createdAt" desc)
      from (
        select
          pr.username_key as "usernameKey",
          pr.username,
          pr.role,
          pr.avatar,
          pr.subjects,
          pr.theme,
          pr.install_prompt_dismissed as "installPromptDismissed",
          pr.quiz_prompt_date as "quizPromptDate",
          pr.flashcards_answered as "flashcardsAnswered",
          pr.flashcards_high_score as "flashcardsHighScore",
          pr.created_at as "createdAt",
          pr.updated_at as "updatedAt",
          (select max(e.created_at) from public.activity_events e where e.username_key = pr.username_key) as "lastActiveAt",
          (select count(*) from public.learning_logs l where l.username_key = pr.username_key) as "learningLogs",
          (select count(*) from public.topic_attempts t where t.username_key = pr.username_key) as "topicAttempts",
          (select count(*) from public.exam_attempts x where x.username_key = pr.username_key) as "examAttempts",
          (select count(*) from public.daily_quiz_attempts q where q.username_key = pr.username_key) as "quizAttempts",
          (select count(*) from public.flashcard_sessions f where f.username_key = pr.username_key) as "flashcardSessions"
        from public.profiles pr
      ) p
    ), '[]'::jsonb),
    'sessions', coalesce((
      select jsonb_agg(to_jsonb(s) order by s."createdAt" desc)
      from (
        select username_key as "usernameKey", created_at as "createdAt", expires_at as "expiresAt"
        from public.sessions
      ) s
    ), '[]'::jsonb),
    'activity', coalesce((
      select jsonb_agg(to_jsonb(a) order by a."createdAt" desc)
      from (
        select id, username_key as "usernameKey", event_type as type, summary, detail, created_at as "createdAt"
        from public.activity_events
      ) a
    ), '[]'::jsonb),
    'learningLogs', coalesce((
      select jsonb_agg(to_jsonb(l) order by l."createdAt" desc)
      from (
        select id, username_key as "usernameKey", log_date as "date", subject, topic, learned, confidence, created_at as "createdAt"
        from public.learning_logs
      ) l
    ), '[]'::jsonb),
    'topicAttempts', coalesce((
      select jsonb_agg(to_jsonb(t) order by t."createdAt" desc)
      from (
        select id, username_key as "usernameKey", attempt_date as "date", log_id as "logId", subject, topic, score, total, answers, created_at as "createdAt"
        from public.topic_attempts
      ) t
    ), '[]'::jsonb),
    'examAttempts', coalesce((
      select jsonb_agg(to_jsonb(x) order by x."createdAt" desc)
      from (
        select id, username_key as "usernameKey", attempt_date as "date", subjects, answers, raw_score as "rawScore", total, scaled_score as "scaledScore", per_subject as "perSubject", duration_seconds as "durationSeconds", created_at as "createdAt"
        from public.exam_attempts
      ) x
    ), '[]'::jsonb),
    'quizAttempts', coalesce((
      select jsonb_agg(to_jsonb(q) order by q."createdAt" desc)
      from (
        select id, username_key as "usernameKey", attempt_date as "date", answers, score, total, created_at as "createdAt"
        from public.daily_quiz_attempts
      ) q
    ), '[]'::jsonb),
    'flashcardSessions', coalesce((
      select jsonb_agg(to_jsonb(f) order by f."createdAt" desc)
      from (
        select id, username_key as "usernameKey", session_date as "date", subjects, label, score, answered, duration_seconds as "durationSeconds", created_at as "createdAt"
        from public.flashcard_sessions
      ) f
    ), '[]'::jsonb)
  ) into v_payload;

  return v_payload;
end;
$$;

-- Admin-only role change. Admins cannot demote themselves by mistake.
create or replace function public.admin_set_role(p_username text, p_role text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_key text := lower(btrim(coalesce(p_username, '')));
  v_caller text := public.request_session_profile();
begin
  if not public.is_admin() then
    raise exception 'Admin access only.' using errcode = '42501';
  end if;
  if p_role not in ('learner', 'admin') then
    raise exception 'Role must be learner or admin.';
  end if;
  if v_key = v_caller and p_role = 'learner' then
    raise exception 'You cannot remove your own admin role.';
  end if;

  update public.profiles set role = p_role, updated_at = now() where username_key = v_key;
  if not found then
    raise exception 'Account not found.';
  end if;

  insert into public.activity_events (id, username_key, event_type, summary, detail)
  values (
    gen_random_uuid(),
    v_key,
    'role_changed',
    'Role changed to ' || p_role || ' by @' || coalesce(v_caller, 'admin'),
    jsonb_build_object('role', p_role, 'changedBy', v_caller)
  );

  return jsonb_build_object('usernameKey', v_key, 'role', p_role);
end;
$$;

-- ---------- Row-level security ----------
alter table public.profiles enable row level security;
alter table public.sessions enable row level security;
alter table public.learning_logs enable row level security;
alter table public.topic_attempts enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.daily_quiz_attempts enable row level security;
alter table public.flashcard_sessions enable row level security;

drop policy if exists "account reads profile" on public.profiles;
create policy "account reads profile" on public.profiles
  for select to anon, authenticated
  using (username_key = public.request_session_profile());

drop policy if exists "account updates profile" on public.profiles;
create policy "account updates profile" on public.profiles
  for update to anon, authenticated
  using (username_key = public.request_session_profile())
  with check (username_key = public.request_session_profile());

drop policy if exists "account owns learning logs" on public.learning_logs;
create policy "account owns learning logs" on public.learning_logs
  for all to anon, authenticated
  using (username_key = public.request_session_profile())
  with check (username_key = public.request_session_profile());

drop policy if exists "account owns topic attempts" on public.topic_attempts;
create policy "account owns topic attempts" on public.topic_attempts
  for all to anon, authenticated
  using (username_key = public.request_session_profile())
  with check (username_key = public.request_session_profile());

drop policy if exists "account owns exam attempts" on public.exam_attempts;
create policy "account owns exam attempts" on public.exam_attempts
  for all to anon, authenticated
  using (username_key = public.request_session_profile())
  with check (username_key = public.request_session_profile());

drop policy if exists "account owns daily quiz attempts" on public.daily_quiz_attempts;
create policy "account owns daily quiz attempts" on public.daily_quiz_attempts
  for all to anon, authenticated
  using (username_key = public.request_session_profile())
  with check (username_key = public.request_session_profile());

drop policy if exists "account owns flashcard sessions" on public.flashcard_sessions;
create policy "account owns flashcard sessions" on public.flashcard_sessions
  for all to anon, authenticated
  using (username_key = public.request_session_profile())
  with check (username_key = public.request_session_profile());

alter table public.activity_events enable row level security;

drop policy if exists "account reads activity events" on public.activity_events;
create policy "account reads activity events" on public.activity_events
  for select to anon, authenticated
  using (username_key = public.request_session_profile());

drop policy if exists "account adds activity events" on public.activity_events;
create policy "account adds activity events" on public.activity_events
  for insert to anon, authenticated
  with check (username_key = public.request_session_profile());

-- ---------- API grants ----------
grant usage on schema public to anon, authenticated;

-- Profiles: the client can read its own profile and update only these columns.
-- The PIN hash is never readable or writable through the API.
revoke all on public.profiles from anon, authenticated;
grant select (
  username_key,
  username,
  role,
  avatar,
  subjects,
  theme,
  install_prompt_dismissed,
  quiz_prompt_date,
  flashcards_answered,
  flashcards_high_score,
  created_at,
  updated_at
) on public.profiles to anon, authenticated;
grant update (
  avatar,
  subjects,
  theme,
  install_prompt_dismissed,
  quiz_prompt_date,
  flashcards_answered,
  flashcards_high_score,
  updated_at
) on public.profiles to anon, authenticated;

-- Sessions are only reachable through the account functions.
revoke all on public.sessions from anon, authenticated;

grant select, insert, update, delete on public.learning_logs to anon, authenticated;
grant select, insert, update, delete on public.topic_attempts to anon, authenticated;
grant select, insert, update, delete on public.exam_attempts to anon, authenticated;
grant select, insert, update, delete on public.daily_quiz_attempts to anon, authenticated;
grant select, insert, update, delete on public.flashcard_sessions to anon, authenticated;
grant select, insert on public.activity_events to anon, authenticated;

revoke all on function public.sign_up(text, text, text, text[]) from public;
revoke all on function public.log_in(text, text) from public;
revoke all on function public.log_out(text) from public;
revoke all on function public.request_session_profile() from public;
revoke all on function public.is_admin() from public;
revoke all on function public.admin_bootstrap_state() from public;
revoke all on function public.claim_admin() from public;
revoke all on function public.admin_overview() from public;
revoke all on function public.admin_set_role(text, text) from public;

grant execute on function public.sign_up(text, text, text, text[]) to anon, authenticated;
grant execute on function public.log_in(text, text) to anon, authenticated;
grant execute on function public.log_out(text) to anon, authenticated;
grant execute on function public.request_session_profile() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.admin_bootstrap_state() to anon, authenticated;
grant execute on function public.claim_admin() to anon, authenticated;
grant execute on function public.admin_overview() to anon, authenticated;
grant execute on function public.admin_set_role(text, text) to anon, authenticated;

-- Note: accounts use a username + 6-digit PIN, not email. The PIN is short, so
-- use this for low-stakes learning records, not for sensitive data.
