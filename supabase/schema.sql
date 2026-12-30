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

-- ---------- Duel (live quiz rooms) ----------
-- The room host chooses the subject, question count, timer and points for each room.
drop function if exists public.duel_create_room(text);
drop function if exists public.admin_update_duel_settings(text[], integer, integer, integer, integer);
drop table if exists public.duel_settings;

create table if not exists public.duel_rooms (
  id uuid primary key,
  code text not null unique,
  host_key text not null references public.profiles(username_key) on delete cascade,
  subject text not null,
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished', 'cancelled')),
  question_count integer not null check (question_count between 3 and 20),
  seconds_per_question integer not null check (seconds_per_question between 5 and 60),
  base_points integer not null check (base_points >= 0),
  speed_bonus integer not null check (speed_bonus >= 0),
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);

create table if not exists public.duel_players (
  room_id uuid not null references public.duel_rooms(id) on delete cascade,
  username_key text not null references public.profiles(username_key) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, username_key)
);

create table if not exists public.duel_invites (
  id uuid primary key,
  room_id uuid not null references public.duel_rooms(id) on delete cascade,
  from_key text not null references public.profiles(username_key) on delete cascade,
  to_key text not null references public.profiles(username_key) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'expired')),
  created_at timestamptz not null default now()
);

create table if not exists public.duel_answers (
  room_id uuid not null references public.duel_rooms(id) on delete cascade,
  username_key text not null references public.profiles(username_key) on delete cascade,
  question_index integer not null check (question_index >= 0),
  selected integer,
  ms integer not null default 0,
  correct boolean not null default false,
  points integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (room_id, username_key, question_index)
);

create table if not exists public.duel_results (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.duel_rooms(id) on delete cascade,
  username_key text not null references public.profiles(username_key) on delete cascade,
  subject text not null,
  score integer not null default 0,
  correct integer not null default 0,
  total integer not null default 0,
  placement integer not null default 1,
  played_at timestamptz not null default now(),
  unique (room_id, username_key)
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
create index if not exists duel_rooms_status_idx on public.duel_rooms (status, created_at desc);
create index if not exists duel_players_account_idx on public.duel_players (username_key);
create index if not exists duel_invites_to_idx on public.duel_invites (to_key, status);
create index if not exists duel_invites_room_idx on public.duel_invites (room_id);
create index if not exists duel_answers_room_idx on public.duel_answers (room_id);
create index if not exists duel_results_account_idx on public.duel_results (username_key, played_at desc);
create unique index if not exists duel_invites_pending_unique on public.duel_invites (room_id, to_key) where status = 'pending';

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
set search_path = public, extensions, pg_temp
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
set search_path = public, extensions, pg_temp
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
set search_path = public, extensions, pg_temp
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
set search_path = public, extensions, pg_temp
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
set search_path = public, extensions, pg_temp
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
set search_path = public, extensions, pg_temp
as $$
  select not exists (select 1 from public.profiles where role = 'admin');
$$;

-- Promote the logged-in account to admin when no admin exists yet.
create or replace function public.claim_admin()
returns boolean
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := public.request_session_profile();
  v_has_admin boolean;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;

  -- Make the first-admin claim atomic so only one account can win it.
  perform pg_advisory_xact_lock(hashtextextended('public.claim_admin', 0));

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
set search_path = public, extensions, pg_temp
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
    ), '[]'::jsonb),
    'duelRooms', coalesce((
      select jsonb_agg(to_jsonb(r) order by r."createdAt" desc)
      from (
        select id, code, host_key as "hostKey", subject, status, question_count as "questionCount", seconds_per_question as "secondsPerQuestion", base_points as "basePoints", speed_bonus as "speedBonus", questions, created_at as "createdAt", started_at as "startedAt", finished_at as "finishedAt"
        from public.duel_rooms
      ) r
    ), '[]'::jsonb),
    'duelPlayers', coalesce((
      select jsonb_agg(to_jsonb(p) order by p."joinedAt" asc)
      from (
        select room_id as "roomId", username_key as "usernameKey", joined_at as "joinedAt"
        from public.duel_players
      ) p
    ), '[]'::jsonb),
    'duelInvites', coalesce((
      select jsonb_agg(to_jsonb(i) order by i."createdAt" desc)
      from (
        select id, room_id as "roomId", from_key as "fromKey", to_key as "toKey", status, created_at as "createdAt"
        from public.duel_invites
      ) i
    ), '[]'::jsonb),
    'duelAnswers', coalesce((
      select jsonb_agg(to_jsonb(a) order by a."createdAt" desc)
      from (
        select room_id as "roomId", username_key as "usernameKey", question_index as "questionIndex", selected, ms, correct, points, created_at as "createdAt"
        from public.duel_answers
      ) a
    ), '[]'::jsonb),
    'duelResults', coalesce((
      select jsonb_agg(to_jsonb(r) order by r."playedAt" desc)
      from (
        select id, room_id as "roomId", username_key as "usernameKey", subject, score, correct, total, placement, played_at as "playedAt"
        from public.duel_results
      ) r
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
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := lower(btrim(coalesce(p_username, '')));
  v_caller text := public.request_session_profile();
begin
  if not public.is_admin() then
    raise exception 'Admin access only.' using errcode = '42501';
  end if;
  if p_role is null or p_role not in ('learner', 'admin') then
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

-- ---------- Duel functions ----------
-- Finalize a playing room after its last question. Safe to call more than once.
create or replace function public.duel_finalize_room(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_room public.duel_rooms%rowtype;
  v_now timestamptz := now();
  v_event record;
begin
  select * into v_room from public.duel_rooms where id = p_room_id for update;
  if not found or v_room.status <> 'playing' or v_room.started_at is null then
    return;
  end if;
  if v_now < v_room.started_at + make_interval(secs => v_room.question_count * v_room.seconds_per_question) then
    return;
  end if;

  with totals as (
    select
      p.username_key,
      p.joined_at,
      coalesce(sum(a.points), 0)::int as score,
      coalesce(count(a.question_index) filter (where a.correct), 0)::int as correct
    from public.duel_players p
    left join public.duel_answers a
      on a.room_id = p_room_id and a.username_key = p.username_key
    where p.room_id = p_room_id
    group by p.username_key, p.joined_at
  ), ranked as (
    select
      username_key,
      score,
      correct,
      row_number() over (order by score desc, correct desc, joined_at asc)::int as placement
    from totals
  )
  insert into public.duel_results (room_id, username_key, subject, score, correct, total, placement, played_at)
  select p_room_id, username_key, v_room.subject, score, correct, v_room.question_count, placement, v_now
  from ranked
  on conflict (room_id, username_key) do nothing;

  update public.duel_rooms
  set status = 'finished', finished_at = v_now
  where id = p_room_id;

  for v_event in
    select username_key, placement, score, correct
    from public.duel_results
    where room_id = p_room_id
  loop
    insert into public.activity_events (id, username_key, event_type, summary, detail)
    values (
      gen_random_uuid(),
      v_event.username_key,
      'duel_finished',
      'Duel finished in ' || v_room.subject || ': ' || v_event.score || ' points, place ' || v_event.placement,
      jsonb_build_object(
        'roomId', p_room_id,
        'subject', v_room.subject,
        'score', v_event.score,
        'correct', v_event.correct,
        'placement', v_event.placement
      )
    );
  end loop;
end;
$$;

-- Build the room snapshot sent to the browser. It never sends the answer key.
create or replace function public.duel_room_json(p_room_id uuid, p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_room public.duel_rooms%rowtype;
  v_elapsed_ms bigint;
  v_q_ms bigint;
  v_index integer;
  v_remaining bigint;
  v_players jsonb;
  v_invites jsonb;
  v_my_answer jsonb;
  v_question_ids jsonb;
begin
  -- Only the RPCs that pass the caller's own session key may use this helper.
  if p_key is null or p_key <> public.request_session_profile() then
    raise exception 'Log in first.';
  end if;

  select * into v_room from public.duel_rooms where id = p_room_id;
  if not found then
    return null;
  end if;

  v_q_ms := v_room.seconds_per_question * 1000;
  if v_room.status = 'playing' and v_room.started_at is not null then
    v_elapsed_ms := greatest(0, floor(extract(epoch from (now() - v_room.started_at)) * 1000)::bigint);
    v_index := floor(v_elapsed_ms / v_q_ms)::integer;
    if v_index >= v_room.question_count then
      v_index := v_room.question_count;
      v_remaining := 0;
    else
      v_remaining := v_q_ms - (v_elapsed_ms % v_q_ms);
    end if;
  elsif v_room.status = 'finished' then
    v_index := v_room.question_count;
    v_remaining := 0;
  else
    v_index := null;
    v_remaining := null;
  end if;

  select coalesce(jsonb_agg(to_jsonb(pl) order by pl.placement asc, pl.score desc, pl."joinedAt" asc), '[]'::jsonb)
  into v_players
  from (
    select t.*, row_number() over (order by t.score desc, t.correct desc, t."joinedAt" asc)::int as placement
    from (
      select
        p.username_key as "usernameKey",
        pr.username,
        pr.avatar,
        coalesce(sum(a.points), 0)::int as score,
        coalesce(count(a.question_index) filter (where a.correct), 0)::int as correct,
        coalesce(count(a.question_index), 0)::int as answered,
        coalesce(count(a.question_index) filter (where a.question_index = v_index), 0)::int as "answeredCurrent",
        (p.username_key = v_room.host_key) as "isHost",
        p.joined_at as "joinedAt"
      from public.duel_players p
      join public.profiles pr on pr.username_key = p.username_key
      left join public.duel_answers a
        on a.room_id = p_room_id and a.username_key = p.username_key
      where p.room_id = p_room_id
      group by p.username_key, pr.username, pr.avatar, p.joined_at
    ) t
  ) pl;

  select coalesce(jsonb_agg(to_jsonb(pl) order by pl."createdAt" desc), '[]'::jsonb)
  into v_invites
  from (
    select i.id, i.to_key as "toKey", pr.username as "toUsername", pr.avatar as "toAvatar", i.status, i.created_at as "createdAt"
    from public.duel_invites i
    join public.profiles pr on pr.username_key = i.to_key
    where i.room_id = p_room_id
  ) pl;

  select coalesce(jsonb_agg(e.value ->> 'id' order by e.ordinality), '[]'::jsonb)
  into v_question_ids
  from jsonb_array_elements(coalesce(v_room.questions, '[]'::jsonb)) with ordinality as e(value, ordinality);

  if v_index is not null and v_index < v_room.question_count then
    select to_jsonb(m) into v_my_answer
    from (
      select selected, correct, points
      from public.duel_answers
      where room_id = p_room_id and username_key = p_key and question_index = v_index
    ) m;
  else
    v_my_answer := null;
  end if;

  return jsonb_build_object(
    'id', v_room.id,
    'code', v_room.code,
    'subject', v_room.subject,
    'status', v_room.status,
    'hostKey', v_room.host_key,
    'hostUsername', (select username from public.profiles where username_key = v_room.host_key),
    'questionCount', v_room.question_count,
    'secondsPerQuestion', v_room.seconds_per_question,
    'basePoints', v_room.base_points,
    'speedBonus', v_room.speed_bonus,
    'createdAt', v_room.created_at,
    'startedAt', v_room.started_at,
    'finishedAt', v_room.finished_at,
    'questionIds', v_question_ids,
    'currentIndex', v_index,
    'remainingMs', v_remaining,
    'players', v_players,
    'invites', v_invites,
    'myAnswer', v_my_answer,
    'serverNow', now()
  );
end;
$$;

-- Everything the Duel page needs in one poll: settings, current room, invites and leaderboard.
create or replace function public.duel_state()
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := public.request_session_profile();
  v_room_id uuid;
  v_due record;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;

  for v_due in
    select id from public.duel_rooms
    where status = 'playing' and started_at is not null
      and now() >= started_at + make_interval(secs => question_count * seconds_per_question)
  loop
    perform public.duel_finalize_room(v_due.id);
  end loop;

  select d.id into v_room_id
  from public.duel_players p
  join public.duel_rooms d on d.id = p.room_id
  where p.username_key = v_key and d.status in ('waiting', 'playing')
  order by d.created_at desc
  limit 1;

  if v_room_id is null then
    select d.id into v_room_id
    from public.duel_players p
    join public.duel_rooms d on d.id = p.room_id
    where p.username_key = v_key
      and d.status = 'finished'
      and d.finished_at > now() - interval '10 minutes'
    order by d.finished_at desc
    limit 1;
  end if;

  return jsonb_build_object(
    'me', v_key,
    'serverNow', now(),
    'room', case when v_room_id is null then null else public.duel_room_json(v_room_id, v_key) end,
    'invites', coalesce((
      select jsonb_agg(to_jsonb(i) order by i."createdAt" desc)
      from (
        select
          i.id,
          i.room_id as "roomId",
          d.code,
          d.subject,
          d.question_count as "questionCount",
          d.seconds_per_question as "secondsPerQuestion",
          pr.username as "hostUsername",
          pr.avatar as "hostAvatar",
          (select count(*) from public.duel_players pl where pl.room_id = d.id)::int as "playerCount",
          i.created_at as "createdAt"
        from public.duel_invites i
        join public.duel_rooms d on d.id = i.room_id
        join public.profiles pr on pr.username_key = d.host_key
        where i.to_key = v_key
          and i.status = 'pending'
          and d.status = 'waiting'
          and not exists (
            select 1 from public.duel_players pl
            where pl.room_id = d.id and pl.username_key = v_key
          )
      ) i
    ), '[]'::jsonb),
    'leaderboard', coalesce((
      select jsonb_agg(to_jsonb(lb) order by lb."wins" desc, lb."totalScore" desc, lb."duels" asc)
      from (
        select
          res.username_key as "usernameKey",
          p.username,
          p.avatar,
          count(*)::int as duels,
          count(*) filter (where res.placement = 1)::int as wins,
          coalesce(sum(res.score), 0)::int as "totalScore",
          coalesce(max(res.score), 0)::int as "bestScore"
        from public.duel_results res
        join public.profiles p on p.username_key = res.username_key
        group by res.username_key, p.username, p.avatar
        order by wins desc, "totalScore" desc, duels asc
        limit 25
      ) lb
    ), '[]'::jsonb)
  );
end;
$$;

-- Host creates a room with their chosen rules and becomes its first player.
create or replace function public.duel_create_room(
  p_subject text,
  p_question_count integer,
  p_seconds_per_question integer,
  p_base_points integer,
  p_speed_bonus integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := public.request_session_profile();
  v_allowed text[] := array[
    'english', 'mathematics', 'physics', 'chemistry', 'biology', 'economics', 'government',
    'literature', 'commerce', 'principles-of-accounts', 'christian-religious-studies',
    'islamic-studies', 'geography', 'history', 'agricultural-science', 'fine-arts',
    'computer-studies', 'french', 'hausa', 'igbo', 'yoruba', 'arabic', 'music',
    'home-economics', 'physical-health-education'
  ];
  v_subjects text[];
  v_id uuid := gen_random_uuid();
  v_code text;
  v_try integer := 0;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;
  select subjects into v_subjects from public.profiles where username_key = v_key;
  if v_subjects is null then
    raise exception 'Profile not found.';
  end if;
  if not (coalesce(p_subject, '') = any(v_allowed)) then
    raise exception 'Pick a valid subject for the duel.';
  end if;
  if not (p_subject = any(v_subjects)) then
    raise exception 'Pick one of your 4 profile subjects for the duel.';
  end if;
  if p_question_count is null or p_question_count < 3 or p_question_count > 20 then
    raise exception 'Questions per duel must be between 3 and 20.';
  end if;
  if p_seconds_per_question is null or p_seconds_per_question < 5 or p_seconds_per_question > 60 then
    raise exception 'Seconds per question must be between 5 and 60.';
  end if;
  if p_base_points is null or p_base_points < 100 or p_base_points > 10000 then
    raise exception 'Base points must be between 100 and 10,000.';
  end if;
  if p_speed_bonus is null or p_speed_bonus < 0 or p_speed_bonus > 5000 then
    raise exception 'Speed bonus must be between 0 and 5,000.';
  end if;

  if exists (
    select 1 from public.duel_players p
    join public.duel_rooms d on d.id = p.room_id
    where p.username_key = v_key and d.status in ('waiting', 'playing')
  ) then
    raise exception 'Leave your current room before you create a new one.';
  end if;

  loop
    v_try := v_try + 1;
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text || v_try::text), 1, 6));
    begin
      insert into public.duel_rooms (
        id, code, host_key, subject, question_count, seconds_per_question, base_points, speed_bonus
      ) values (
        v_id, v_code, v_key, p_subject, p_question_count, p_seconds_per_question,
        p_base_points, p_speed_bonus
      );
      exit;
    exception when unique_violation then
      if v_try >= 8 then
        raise exception 'Could not create a room code. Try again.';
      end if;
    end;
  end loop;

  insert into public.duel_players (room_id, username_key) values (v_id, v_key);

  insert into public.activity_events (id, username_key, event_type, summary, detail)
  values (
    gen_random_uuid(), v_key, 'duel_room_created',
    'Opened a duel room in ' || p_subject || ' (code ' || v_code || ')',
    jsonb_build_object(
      'roomId', v_id, 'code', v_code, 'subject', p_subject,
      'questionCount', p_question_count, 'secondsPerQuestion', p_seconds_per_question,
      'basePoints', p_base_points, 'speedBonus', p_speed_bonus
    )
  );

  return public.duel_room_json(v_id, v_key);
end;
$$;

-- Host changes the rules of a waiting room.
create or replace function public.duel_update_room_settings(
  p_room_id uuid,
  p_question_count integer,
  p_seconds_per_question integer,
  p_base_points integer,
  p_speed_bonus integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := public.request_session_profile();
  v_room public.duel_rooms%rowtype;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;

  select * into v_room from public.duel_rooms where id = p_room_id for update;
  if not found then
    raise exception 'Room not found.';
  end if;
  if v_room.host_key <> v_key then
    raise exception 'Only the host can change the room rules.';
  end if;
  if v_room.status <> 'waiting' then
    raise exception 'Room rules cannot be changed after the duel starts.';
  end if;
  if p_question_count is null or p_question_count < 3 or p_question_count > 20 then
    raise exception 'Questions per duel must be between 3 and 20.';
  end if;
  if p_seconds_per_question is null or p_seconds_per_question < 5 or p_seconds_per_question > 60 then
    raise exception 'Seconds per question must be between 5 and 60.';
  end if;
  if p_base_points is null or p_base_points < 100 or p_base_points > 10000 then
    raise exception 'Base points must be between 100 and 10,000.';
  end if;
  if p_speed_bonus is null or p_speed_bonus < 0 or p_speed_bonus > 5000 then
    raise exception 'Speed bonus must be between 0 and 5,000.';
  end if;

  update public.duel_rooms
  set question_count = p_question_count,
      seconds_per_question = p_seconds_per_question,
      base_points = p_base_points,
      speed_bonus = p_speed_bonus
  where id = p_room_id;

  return public.duel_room_json(p_room_id, v_key);
end;
$$;

-- Host invites a learner by username. One pending invite per learner per room.
create or replace function public.duel_invite(p_room_id uuid, p_username text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := public.request_session_profile();
  v_target text := lower(btrim(coalesce(p_username, '')));
  v_room public.duel_rooms%rowtype;
  v_id uuid := gen_random_uuid();
  v_count integer;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;

  select * into v_room from public.duel_rooms where id = p_room_id for update;
  if not found then
    raise exception 'Room not found.';
  end if;
  if v_room.host_key <> v_key then
    raise exception 'Only the host can invite learners.';
  end if;
  if v_room.status <> 'waiting' then
    raise exception 'This duel has already started.';
  end if;
  if v_target = v_key then
    raise exception 'You are already in the room.';
  end if;
  if not exists (select 1 from public.profiles where username_key = v_target) then
    raise exception 'No learner has that username.';
  end if;

  select count(*) into v_count from public.duel_players where room_id = p_room_id;
  if v_count >= 4 then
    raise exception 'This room is full (4 players max).';
  end if;
  if exists (select 1 from public.duel_players where room_id = p_room_id and username_key = v_target) then
    raise exception 'That learner is already in the room.';
  end if;
  if exists (select 1 from public.duel_invites where room_id = p_room_id and to_key = v_target and status = 'pending') then
    raise exception 'That learner already has a pending invite.';
  end if;

  insert into public.duel_invites (id, room_id, from_key, to_key)
  values (v_id, p_room_id, v_key, v_target);

  insert into public.activity_events (id, username_key, event_type, summary, detail)
  values (
    gen_random_uuid(), v_key, 'duel_invite_sent',
    'Invited @' || v_target || ' to a duel room',
    jsonb_build_object('roomId', p_room_id, 'to', v_target)
  );

  return jsonb_build_object('id', v_id, 'roomId', p_room_id, 'toKey', v_target);
end;
$$;

-- Invited learner accepts or declines an invite.
create or replace function public.duel_respond_invite(p_invite_id uuid, p_accept boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := public.request_session_profile();
  v_invite public.duel_invites%rowtype;
  v_room public.duel_rooms%rowtype;
  v_count integer;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;

  select * into v_invite from public.duel_invites where id = p_invite_id for update;
  if not found then
    raise exception 'That invite no longer exists.';
  end if;
  if v_invite.to_key <> v_key then
    raise exception 'That invite is not for you.';
  end if;
  if v_invite.status <> 'pending' then
    raise exception 'That invite was already answered.';
  end if;

  select * into v_room from public.duel_rooms where id = v_invite.room_id for update;
  if not found then
    raise exception 'Room not found.';
  end if;

  if coalesce(p_accept, false) then
    if v_room.status <> 'waiting' then
      raise exception 'This duel has already started.';
    end if;
    select count(*) into v_count from public.duel_players where room_id = v_invite.room_id;
    if v_count >= 4 then
      raise exception 'This room is full (4 players max).';
    end if;
    if exists (select 1 from public.duel_players where room_id = v_invite.room_id and username_key = v_key) then
      update public.duel_invites set status = 'accepted' where id = p_invite_id;
      return jsonb_build_object('accepted', true, 'room', public.duel_room_json(v_invite.room_id, v_key));
    end if;

    insert into public.duel_players (room_id, username_key) values (v_invite.room_id, v_key);
    update public.duel_invites set status = 'accepted' where id = p_invite_id;

    insert into public.activity_events (id, username_key, event_type, summary, detail)
    values (
      gen_random_uuid(), v_key, 'duel_invite_accepted',
      'Accepted a duel invite to ' || v_room.subject,
      jsonb_build_object('roomId', v_room.id, 'subject', v_room.subject)
    );

    return jsonb_build_object('accepted', true, 'room', public.duel_room_json(v_invite.room_id, v_key));
  end if;

  update public.duel_invites set status = 'declined' where id = p_invite_id;
  insert into public.activity_events (id, username_key, event_type, summary, detail)
  values (
    gen_random_uuid(), v_key, 'duel_invite_declined', 'Declined a duel invite',
    jsonb_build_object('roomId', v_room.id)
  );
  return jsonb_build_object('accepted', false, 'room', null);
end;
$$;

-- Leave a waiting room. If the host leaves, the next player becomes host.
create or replace function public.duel_leave_room(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := public.request_session_profile();
  v_room public.duel_rooms%rowtype;
  v_next text;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;

  select * into v_room from public.duel_rooms where id = p_room_id for update;
  if not found then
    return;
  end if;
  if v_room.status <> 'waiting' then
    raise exception 'You can only leave a room that is waiting.';
  end if;
  if not exists (select 1 from public.duel_players where room_id = p_room_id and username_key = v_key) then
    return;
  end if;

  delete from public.duel_players where room_id = p_room_id and username_key = v_key;

  if v_room.host_key = v_key then
    select username_key into v_next
    from public.duel_players
    where room_id = p_room_id
    order by joined_at asc
    limit 1;
    if v_next is null then
      delete from public.duel_rooms where id = p_room_id;
    else
      update public.duel_rooms set host_key = v_next where id = p_room_id;
    end if;
  end if;
end;
$$;

-- Host starts the duel with the selected question ids and answer key.
-- The questions are fixed at start, and the timer runs on the server clock.
create or replace function public.duel_start_room(p_room_id uuid, p_questions jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := public.request_session_profile();
  v_room public.duel_rooms%rowtype;
  v_count integer;
  v_questions jsonb;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;

  select * into v_room from public.duel_rooms where id = p_room_id for update;
  if not found then
    raise exception 'Room not found.';
  end if;
  if v_room.host_key <> v_key then
    raise exception 'Only the host can start the duel.';
  end if;
  if v_room.status <> 'waiting' then
    raise exception 'This duel has already started.';
  end if;

  select count(*) into v_count from public.duel_players where room_id = p_room_id;
  if v_count < 2 then
    raise exception 'Invite at least one more learner before you start.';
  end if;

  if p_questions is null or jsonb_typeof(p_questions) <> 'array'
    or jsonb_array_length(p_questions) <> v_room.question_count then
    raise exception 'Send exactly % questions.', v_room.question_count;
  end if;
  if (
    select count(distinct e.value ->> 'id') from jsonb_array_elements(p_questions) e
  ) <> v_room.question_count then
    raise exception 'Each question must be unique.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_questions) e
    where jsonb_typeof(e.value) <> 'object'
      or coalesce(jsonb_typeof(e.value -> 'id'), '') <> 'string'
      or char_length(coalesce(e.value ->> 'id', '')) not between 1 and 120
      or coalesce(e.value ->> 'answer', '') !~ '^[0-3]$'
  ) then
    raise exception 'Each question needs an id and an answer from 0 to 3.';
  end if;

  select jsonb_agg(
    jsonb_build_object('id', e.value ->> 'id', 'answer', (e.value ->> 'answer')::int)
    order by e.ordinality
  )
  into v_questions
  from jsonb_array_elements(p_questions) with ordinality as e(value, ordinality);

  update public.duel_rooms
  set status = 'playing', started_at = now(), questions = v_questions, finished_at = null
  where id = p_room_id;

  insert into public.activity_events (id, username_key, event_type, summary, detail)
  values (
    gen_random_uuid(), v_key, 'duel_started',
    'Started a ' || v_room.subject || ' duel with ' || v_count || ' players',
    jsonb_build_object('roomId', p_room_id, 'subject', v_room.subject, 'players', v_count)
  );

  return public.duel_room_json(p_room_id, v_key);
end;
$$;

-- Submit one answer. The server checks the clock and scores it with a speed bonus.
create or replace function public.duel_answer(p_room_id uuid, p_question_index integer, p_selected integer)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_key text := public.request_session_profile();
  v_room public.duel_rooms%rowtype;
  v_elapsed_ms bigint;
  v_question_ms bigint;
  v_start_ms bigint;
  v_index integer;
  v_answer integer;
  v_ms integer;
  v_correct boolean;
  v_points integer := 0;
  v_ratio numeric;
  v_inserted integer;
begin
  if v_key is null then
    raise exception 'Log in first.';
  end if;

  select * into v_room from public.duel_rooms where id = p_room_id;
  if not found or v_room.status <> 'playing' or v_room.started_at is null then
    raise exception 'This duel is not running.';
  end if;
  if not exists (select 1 from public.duel_players where room_id = p_room_id and username_key = v_key) then
    raise exception 'You are not in this duel.';
  end if;

  v_question_ms := v_room.seconds_per_question * 1000;
  v_elapsed_ms := greatest(0, floor(extract(epoch from (now() - v_room.started_at)) * 1000)::bigint);
  v_index := floor(v_elapsed_ms / v_question_ms)::integer;
  v_start_ms := p_question_index::bigint * v_question_ms;

  if p_question_index is null or p_question_index < 0 or p_question_index >= v_room.question_count then
    raise exception 'That question does not exist.';
  end if;
  if p_question_index <> v_index then
    raise exception 'That question is not active now.';
  end if;
  if v_elapsed_ms >= v_start_ms + v_question_ms then
    raise exception 'Time is up for that question.';
  end if;
  if p_selected is not null and (p_selected < 0 or p_selected > 3) then
    raise exception 'That answer option is not valid.';
  end if;

  v_answer := (v_room.questions -> p_question_index ->> 'answer')::int;
  v_correct := p_selected is not null and p_selected = v_answer;
  v_ms := (v_elapsed_ms - v_start_ms)::integer;
  if v_correct then
    v_ratio := greatest(0::numeric, 1::numeric - (v_ms::numeric / v_question_ms::numeric));
    v_points := v_room.base_points + floor(v_room.speed_bonus * v_ratio)::int;
  end if;

  insert into public.duel_answers (room_id, username_key, question_index, selected, ms, correct, points)
  values (p_room_id, v_key, p_question_index, p_selected, v_ms, v_correct, v_points)
  on conflict (room_id, username_key, question_index) do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then
    raise exception 'You already answered this question.';
  end if;

  return jsonb_build_object(
    'correct', v_correct,
    'points', v_points,
    'correctAnswer', v_answer,
    'selected', p_selected
  );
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
alter table public.duel_rooms enable row level security;
alter table public.duel_players enable row level security;
alter table public.duel_invites enable row level security;
alter table public.duel_answers enable row level security;
alter table public.duel_results enable row level security;

drop policy if exists "account reads activity events" on public.activity_events;
create policy "account reads activity events" on public.activity_events
  for select to anon, authenticated
  using (username_key = public.request_session_profile());

drop policy if exists "account adds activity events" on public.activity_events;
create policy "account adds activity events" on public.activity_events
  for insert to anon, authenticated
  with check (
    username_key = public.request_session_profile()
    and (
      event_type in (
        'page_view', 'profile_updated', 'theme_changed', 'install_prompt_dismissed',
        'learning_log', 'topic_attempt', 'exam_attempt', 'daily_quiz', 'flashcard_session',
        'video_opened', 'video_watched', 'video_unwatched', 'playlist_opened',
        'syllabus_opened', 'syllabus_downloaded', 'duel_room_created',
        'duel_invite_sent', 'duel_started'
      )
      or (event_type = 'admin_action' and public.is_admin())
    )
  );

-- ---------- API grants ----------
-- Supabase default privileges can grant new objects to API roles. Start from no
-- access, then grant only what each role needs. Tables also have RLS enabled,
-- so a missed revoke still cannot open another account's rows.
grant usage on schema public to anon, authenticated;
revoke create on schema public from public, anon, authenticated;

revoke all on public.profiles, public.sessions, public.learning_logs, public.topic_attempts,
  public.exam_attempts, public.daily_quiz_attempts, public.flashcard_sessions,
  public.activity_events, public.duel_rooms, public.duel_players, public.duel_invites,
  public.duel_answers, public.duel_results
  from public, anon, authenticated;

-- Profiles: the client can read its own profile and update only these columns.
-- The PIN hash, role and username are never writable through the API.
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

-- Sessions have no API grants. They are reachable only through account functions.

-- Learner records: each account can read and change only its own rows (RLS).
grant select, insert, update, delete on public.learning_logs to anon, authenticated;
grant select, insert, update, delete on public.topic_attempts to anon, authenticated;
grant select, insert, update, delete on public.exam_attempts to anon, authenticated;
grant select, insert, update, delete on public.daily_quiz_attempts to anon, authenticated;
grant select, insert, update, delete on public.flashcard_sessions to anon, authenticated;
grant select, insert on public.activity_events to anon, authenticated;

-- Duel tables have no API grants. They are reached only through duel functions.

-- Function execute starts at zero for the API roles.
revoke all on function public.sign_up(text, text, text, text[]) from public, anon, authenticated;
revoke all on function public.log_in(text, text) from public, anon, authenticated;
revoke all on function public.log_out(text) from public, anon, authenticated;
revoke all on function public.request_session_profile() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon, authenticated;
revoke all on function public.admin_bootstrap_state() from public, anon, authenticated;
revoke all on function public.claim_admin() from public, anon, authenticated;
revoke all on function public.admin_overview() from public, anon, authenticated;
revoke all on function public.admin_set_role(text, text) from public, anon, authenticated;
revoke all on function public.duel_state() from public, anon, authenticated;
revoke all on function public.duel_create_room(text, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.duel_update_room_settings(uuid, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.duel_invite(uuid, text) from public, anon, authenticated;
revoke all on function public.duel_respond_invite(uuid, boolean) from public, anon, authenticated;
revoke all on function public.duel_leave_room(uuid) from public, anon, authenticated;
revoke all on function public.duel_start_room(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.duel_answer(uuid, integer, integer) from public, anon, authenticated;
revoke all on function public.duel_room_json(uuid, text) from public, anon, authenticated;
revoke all on function public.duel_finalize_room(uuid) from public, anon, authenticated;

grant execute on function public.sign_up(text, text, text, text[]) to anon, authenticated;
grant execute on function public.log_in(text, text) to anon, authenticated;
grant execute on function public.log_out(text) to anon, authenticated;
grant execute on function public.request_session_profile() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.admin_bootstrap_state() to anon, authenticated;
grant execute on function public.claim_admin() to anon, authenticated;
grant execute on function public.admin_overview() to anon, authenticated;
grant execute on function public.admin_set_role(text, text) to anon, authenticated;
grant execute on function public.duel_state() to anon, authenticated;
grant execute on function public.duel_create_room(text, integer, integer, integer, integer) to anon, authenticated;
grant execute on function public.duel_update_room_settings(uuid, integer, integer, integer, integer) to anon, authenticated;
grant execute on function public.duel_invite(uuid, text) to anon, authenticated;
grant execute on function public.duel_respond_invite(uuid, boolean) to anon, authenticated;
grant execute on function public.duel_leave_room(uuid) to anon, authenticated;
grant execute on function public.duel_start_room(uuid, jsonb) to anon, authenticated;
grant execute on function public.duel_answer(uuid, integer, integer) to anon, authenticated;

-- Internal helpers stay private: duel_room_json and duel_finalize_room.

-- Note: accounts use a username + 6-digit PIN, not email. The PIN is short, so
-- use this for low-stakes learning records, not for sensitive data.
