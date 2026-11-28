-- sivakuCS accounts: everything the site stores about a student.
-- Safe to run more than once (npm run db:migrate, or paste into Neon's SQL
-- Editor). The privacy page (app/privacy/page.tsx) describes these tables;
-- keep the two in step.
--
-- Changes after the first version are "alter table ... add column if not
-- exists" with nullable columns, never a rewrite: rows written before them
-- simply hold null (V2: an attempt from before time was tracked).

-- One row per Google account that has signed in: Google's account id
-- ("sub"), and from V2 the name and email Google gives at each sign-in
-- (the site owner can see them; never the picture).
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  google_sub text not null unique,
  created_at timestamptz not null default now()
);
alter table users add column if not exists name text;
alter table users add column if not exists email text;
-- When the user last used the site while signed in, to the hour: updated at
-- most once an hour (lib/db/attempts.ts, touchUser).
alter table users add column if not exists last_seen_at timestamptz;

-- One row per attempt at an exam, from the timer question to Submit.
create table if not exists attempts (
  id uuid primary key,
  user_id uuid not null references users (id) on delete cascade,
  exam_id text not null,
  started_at timestamptz not null,
  submitted_at timestamptz,
  timed boolean not null,
  -- True when the timer ran out rather than the student pressing Submit.
  automatic boolean not null default false,
  score integer,
  max_score integer
);
create index if not exists attempts_user_started on attempts (user_id, started_at desc);

-- Each question's latest result in an attempt, from Test or Submit,
-- overwritten each time (no history). cases: [{"name", "points", "passed"}].
create table if not exists question_results (
  attempt_id uuid not null references attempts (id) on delete cascade,
  question_id text not null,
  points integer not null,
  max_points integer not null,
  compiled boolean not null,
  cases jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);
-- V2: per-question summaries, never keystrokes. All null on results saved
-- before V2 ("time not recorded").
--   variant        the bank variant served ("a", "b", "c"); null outside a bank
--   repeat         an earlier attempt served this question (activity in it, or open 2+ minutes)
--   active_ms      active time: editor or console focused, tab visible, input in the last 60 s
--   runs, tests    presses of Run and Test
--   first_pass_ms  active time at the first Test or Submit that earned every point
alter table question_results add column if not exists variant text;
alter table question_results add column if not exists repeat boolean;
alter table question_results add column if not exists active_ms integer;
alter table question_results add column if not exists runs integer;
alter table question_results add column if not exists tests integer;
alter table question_results add column if not exists first_pass_ms integer;

-- Only the last code a student sent with Test or Submit, per question,
-- overwritten each time. files: {"Main.java": "..."}.
create table if not exists submissions (
  user_id uuid not null references users (id) on delete cascade,
  exam_id text not null,
  question_id text not null,
  files jsonb not null,
  attempt_id uuid references attempts (id) on delete set null,
  submitted_at timestamptz not null default now(),
  primary key (user_id, exam_id, question_id)
);

-- V2: one goal per exam per user, editable: a target percentage (50 to
-- 100). reached_at is set the first time the readiness meter shows the
-- goal reached, so it is celebrated once; a new target is a new goal and
-- clears it (lib/db/progress.ts).
create table if not exists goals (
  user_id uuid not null references users (id) on delete cascade,
  exam_id text not null,
  target integer not null check (target between 50 and 100),
  created_at timestamptz not null default now(),
  reached_at timestamptz,
  primary key (user_id, exam_id)
);
