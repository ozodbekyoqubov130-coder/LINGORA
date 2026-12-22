-- Lingora core schema: learners, content, attempts, assessments, activity.
-- Rule: a learner can read their own rows; every score, XP value and unlock is
-- written only by the SECURITY DEFINER functions in the next migration.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create type public.cefr_level as enum ('A0','A1','A2','B1','B2','C1','C2');
create type public.skill as enum ('grammar','vocabulary','reading','listening','writing','speaking');
create type public.exercise_kind as enum ('choice','gap','order');

-- ---------------------------------------------------------------- learners
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  ui_locale text not null default 'uz' check (ui_locale in ('uz','en','ru')),
  native_language text check (native_language in ('uz','ru','kk','tg','kaa','other')),
  timezone text not null default 'Asia/Tashkent' check (char_length(timezone) <= 64),
  accent text not null default 'us' check (accent in ('us','gb')),
  self_level public.cefr_level,
  -- Where the learner stands on the path. Not client-writable.
  path_level public.cefr_level,
  goals text[] not null default '{}' check (
    goals <@ array['general','ielts','academic','business','travel','speaking','career'] and cardinality(goals) <= 7
  ),
  daily_minutes smallint not null default 15 check (daily_minutes between 5 and 180),
  target_level public.cefr_level,
  target_date date,
  practice_style text check (practice_style in ('balanced','reading','listening','exercises')),
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------- content
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  position int not null default 0,
  published boolean not null default false
);
create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  slug text not null unique,
  level public.cefr_level not null,
  title text not null,
  position int not null default 0
);
create table public.units (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  slug text not null unique,
  title text not null,
  position int not null default 0
);
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id) on delete cascade,
  slug text not null unique,
  title text not null,
  -- Localised text is jsonb: {"en": …, "uz": …, "ru": …}
  objective jsonb not null,
  explanation jsonb not null,
  examples jsonb not null default '[]',
  summary jsonb not null,
  minutes smallint not null default 5 check (minutes between 1 and 120),
  position int not null default 0,
  published boolean not null default false
);
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  position int not null,
  kind public.exercise_kind not null,
  skill public.skill not null,
  topic text not null,
  prompt text not null,
  options jsonb,
  unique (lesson_id, position),
  check ((kind = 'gap') = (options is null))
);
-- Kept apart from exercises so no client role can ever select an answer key.
create table public.exercise_answers (
  exercise_id uuid primary key references public.exercises (id) on delete cascade,
  accepted text[] not null check (cardinality(accepted) > 0),
  feedback jsonb not null
);

-- ---------------------------------------------------------------- practice
create table public.lesson_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  started_at timestamptz not null default now(),
  last_event_at timestamptz not null default now(),
  finished_at timestamptz,
  correct int,
  total int,
  passed boolean
);
create unique index lesson_runs_one_open on public.lesson_runs (user_id, lesson_id) where finished_at is null;
create index lesson_runs_user on public.lesson_runs (user_id, lesson_id, finished_at);

create table public.exercise_attempts (
  id bigint generated always as identity primary key,
  run_id uuid not null references public.lesson_runs (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  answer text not null,
  is_correct boolean not null,
  active_seconds smallint not null,
  created_at timestamptz not null default now(),
  unique (run_id, exercise_id)
);
create index exercise_attempts_user on public.exercise_attempts (user_id, created_at desc);

create table public.xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount int not null check (amount > 0),
  reason text not null,
  ref_id uuid,
  day date not null,
  created_at timestamptz not null default now()
);
create index xp_events_user on public.xp_events (user_id, day);
-- A lesson's first-pass reward exists at most once, even under concurrent calls.
create unique index xp_events_first_pass on public.xp_events (user_id, ref_id) where reason = 'lesson_first_pass';
create unique index xp_events_revision on public.xp_events (user_id, ref_id, day) where reason = 'lesson_revision';
create unique index xp_events_challenge on public.xp_events (user_id, day) where reason = 'daily_challenge';

create table public.daily_activity (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  xp int not null default 0,
  answered int not null default 0,
  correct int not null default 0,
  lessons_passed int not null default 0,
  active_seconds int not null default 0,
  primary key (user_id, day)
);

-- -------------------------------------------------------------- assessment
create table public.placement_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  level public.cefr_level not null,
  skill public.skill not null,
  -- Author-assigned from the item's level until real response data allows calibration.
  difficulty numeric not null,
  passage text,
  audio_text text,
  prompt text not null,
  options jsonb not null,
  correct_index smallint not null,
  active boolean not null default true
);
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null default 'placement' check (kind in ('placement')),
  started_at timestamptz not null default now(),
  last_event_at timestamptz not null default now(),
  completed_at timestamptz,
  -- False when the learner cannot play sound: listening is then left out, not marked wrong.
  with_audio boolean not null default true,
  current_item_id uuid references public.placement_items (id),
  theta numeric,
  standard_error numeric,
  estimated_level public.cefr_level,
  confidence numeric check (confidence between 0 and 1),
  skill_profile jsonb
);
create unique index assessments_one_open on public.assessments (user_id) where completed_at is null;
create index assessments_user on public.assessments (user_id, completed_at desc);
create table public.assessment_responses (
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  item_id uuid not null references public.placement_items (id),
  user_id uuid not null references public.profiles (id) on delete cascade,
  choice smallint,              -- null means "I don't know"
  is_correct boolean not null,
  created_at timestamptz not null default now(),
  primary key (assessment_id, item_id)
);
create index assessment_responses_user on public.assessment_responses (user_id, item_id);

create index modules_course on public.modules (course_id);
create index units_module on public.units (module_id);
create index lessons_unit on public.lessons (unit_id);

-- --------------------------------------------------- privileges + row security
-- Supabase grants broad default privileges to the API roles, so start from zero.
do $$ declare t text; begin
  foreach t in array array['profiles','courses','modules','units','lessons','exercises','exercise_answers',
    'lesson_runs','exercise_attempts','xp_events','daily_activity','placement_items','assessments','assessment_responses'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from public, anon, authenticated', t);
  end loop;
end $$;

grant select on public.profiles, public.courses, public.modules, public.units, public.lessons, public.exercises,
  public.lesson_runs, public.exercise_attempts, public.xp_events, public.daily_activity, public.assessments
  to authenticated;
-- exercise_answers, placement_items and assessment_responses: no client access at all.

-- path_level and created_at are deliberately missing from this list.
grant update (full_name, ui_locale, native_language, timezone, accent, self_level, goals, daily_minutes,
  target_level, target_date, practice_style, onboarded_at) on public.profiles to authenticated;

create policy own_profile_read on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy own_profile_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy own_runs on public.lesson_runs for select to authenticated using (user_id = (select auth.uid()));
create policy own_attempts on public.exercise_attempts for select to authenticated using (user_id = (select auth.uid()));
create policy own_xp on public.xp_events for select to authenticated using (user_id = (select auth.uid()));
create policy own_activity on public.daily_activity for select to authenticated using (user_id = (select auth.uid()));
create policy own_assessments on public.assessments for select to authenticated using (user_id = (select auth.uid()));

create policy published_courses on public.courses for select to authenticated using (published);
create policy published_modules on public.modules for select to authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and c.published));
create policy published_units on public.units for select to authenticated
  using (exists (select 1 from public.modules m where m.id = module_id));
create policy published_lessons on public.lessons for select to authenticated using (published);
create policy published_exercises on public.exercises for select to authenticated
  using (exists (select 1 from public.lessons l where l.id = lesson_id and l.published));

-- ---------------------------------------------------------------- triggers
create function private.touch_profile() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  perform now() at time zone new.timezone;  -- rejects unknown zones, which would break daily activity
  return new;
end $$;
create trigger profiles_touch before insert or update on public.profiles
  for each row execute function private.touch_profile();

create function private.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, ui_locale)
  values (
    new.id,
    left(trim(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', '')), 80),
    case when new.raw_user_meta_data->>'ui_locale' in ('uz','en','ru') then new.raw_user_meta_data->>'ui_locale' else 'uz' end
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();
