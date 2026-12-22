-- Reading and listening practice, and timed exam-style papers. One model for all of them: a paper has
-- parts (texts, recordings to be read aloud, or writing tasks) and numbered questions.
-- No client role can read these tables. Functions hand out a paper once it has been started, and
-- the answers only after it has been submitted.

create table public.papers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind text not null check (kind in ('reading', 'listening', 'writing')),
  level public.cefr_level not null,
  title text not null,
  exam boolean not null default false,       -- timed, one sitting
  minutes int not null check (minutes between 1 and 120),
  parts jsonb not null check (jsonb_typeof(parts) = 'array'),
  position int not null default 0,
  published boolean not null default true
);
create table public.paper_questions (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.papers (id) on delete cascade,
  number int not null check (number > 0),
  part int not null,
  kind text not null check (kind in ('choice', 'select', 'gap')),
  prompt text not null,
  options jsonb,
  accepted text[] not null check (cardinality(accepted) > 0),
  evidence text,                             -- the words of the text that give the answer; null when the point is that it does not say
  unique (paper_id, number),
  check ((kind = 'gap') = (options is null))
);
create table public.paper_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  paper_id uuid not null references public.papers (id) on delete cascade,
  started_at timestamptz not null default now(),
  deadline timestamptz,
  answers jsonb not null default '{}' check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 60000),
  submitted_at timestamptz,
  answered int, correct int, total int
);
create unique index paper_runs_one_open on public.paper_runs (user_id, paper_id) where submitted_at is null;
create index paper_runs_user on public.paper_runs (user_id, submitted_at desc);
create index paper_runs_paper on public.paper_runs (paper_id);
create unique index xp_events_paper on public.xp_events (user_id, ref_id) where reason = 'paper';

do $$ declare t text; begin
  foreach t in array array['papers', 'paper_questions', 'paper_runs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop;
end $$;

create function private.right_answer(p_answer text, p_accepted text[]) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(private.normalise_answer(p_answer) in (select private.normalise_answer(x) from unnest(p_accepted) x), false)
$$;
create function private.count_words(p text) returns int language sql immutable set search_path = '' as $$
  select coalesce(array_length(regexp_split_to_array(nullif(trim(p), ''), '\s+'), 1), 0)
$$;

create function public.get_papers() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  return coalesce((select jsonb_agg(jsonb_build_object('slug', p.slug, 'kind', p.kind, 'level', p.level, 'title', p.title, 'exam', p.exam, 'minutes', p.minutes,
      'questions', (select count(*) from public.paper_questions q where q.paper_id = p.id),
      'open', exists (select 1 from public.paper_runs r where r.user_id = uid and r.paper_id = p.id and r.submitted_at is null),
      'last', (select jsonb_build_object('id', r.id, 'correct', r.correct, 'total', r.total, 'submitted_at', r.submitted_at) from public.paper_runs r
        where r.user_id = uid and r.paper_id = p.id and r.submitted_at is not null order by r.submitted_at desc limit 1),
      'best', (select max(r.correct) from public.paper_runs r where r.user_id = uid and r.paper_id = p.id and r.submitted_at is not null)
    ) order by p.exam, p.level, p.position, p.slug) from public.papers p where p.published), '[]'::jsonb);
end $$;

create function public.start_paper(p_slug text) returns uuid language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); p public.papers; rid uuid;
begin
  select * into p from public.papers where slug = p_slug and published;
  if not found then raise exception 'paper_not_found' using errcode = 'P0002'; end if;
  insert into public.paper_runs (user_id, paper_id, deadline)
    values (uid, p.id, case when p.exam then now() + make_interval(mins => p.minutes) end)
    on conflict (user_id, paper_id) where submitted_at is null do nothing;
  select id into rid from public.paper_runs where user_id = uid and paper_id = p.id and submitted_at is null;
  return rid;
end $$;

-- Before it is started a paper shows only its outline.
create function public.get_paper(p_slug text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user(); p public.papers; r public.paper_runs; began boolean;
begin
  select * into p from public.papers where slug = p_slug and published;
  if not found then return null; end if;
  select * into r from public.paper_runs where user_id = uid and paper_id = p.id and submitted_at is null;
  began := found;
  return jsonb_build_object('slug', p.slug, 'kind', p.kind, 'level', p.level, 'title', p.title, 'exam', p.exam, 'minutes', p.minutes,
    'count', (select count(*) from public.paper_questions q where q.paper_id = p.id), 'part_count', jsonb_array_length(p.parts),
    'run', case when began then jsonb_build_object('id', r.id, 'answers', r.answers,
      'seconds_left', case when r.deadline is not null then greatest(0, extract(epoch from r.deadline - now()))::int end) end,
    'parts', case when began then p.parts end,
    'questions', case when began then coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'number', q.number, 'part', q.part, 'kind', q.kind, 'prompt', q.prompt, 'options', q.options) order by q.number)
      from public.paper_questions q where q.paper_id = p.id), '[]'::jsonb) end);
end $$;

-- Answers may arrive a little after the deadline, for slow connections.
create function public.save_paper(p_run uuid, p_answers jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  update public.paper_runs set answers = p_answers where id = p_run and user_id = uid and submitted_at is null
    and (deadline is null or now() < deadline + interval '30 seconds');
  if not found then raise exception 'time_up'; end if;
end $$;

create function public.submit_paper(p_run uuid, p_answers jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); r public.paper_runs; p public.papers; a jsonb; n int; done int; good int; written int := 0; spent int;
begin
  select * into r from public.paper_runs where id = p_run and user_id = uid for update;
  if not found then raise exception 'run_not_found' using errcode = 'P0002'; end if;
  if r.submitted_at is not null then return r.id; end if;
  select * into p from public.papers where id = r.paper_id;
  -- After the deadline only what was saved in time counts.
  a := case when p_answers is null or now() >= r.deadline + interval '30 seconds' then r.answers else p_answers end;
  select count(*), count(*) filter (where trim(coalesce(a->>q.id::text, '')) <> ''), count(*) filter (where private.right_answer(a->>q.id::text, q.accepted))
    into n, done, good from public.paper_questions q where q.paper_id = p.id;
  if p.kind = 'writing' then
    select coalesce(sum(private.count_words(v.value)), 0), count(*) filter (where private.count_words(v.value) > 0) into written, done from jsonb_each_text(a) v;
    good := null; n := null;
  end if;
  update public.paper_runs set answers = a, submitted_at = now(), answered = done, correct = good, total = n where id = r.id;
  spent := least(extract(epoch from now() - r.started_at), p.minutes * case when p.exam then 60 else 90 end)::int;
  -- A long writing paper is a day's work even though it has only two answers.
  perform private.record_activity(uid, p_answered => case when written >= 100 then 5 else done end, p_correct => coalesce(good, 0), p_seconds => case when done > 0 then spent else 0 end);
  -- One reward per paper: for a pass in practice, for a real attempt in an exam paper.
  if p.exam and (written >= 200 or done >= n / 2.0) then perform private.award_xp(uid, 60, 'paper', p.id);
  elsif not p.exam and good::numeric / n >= 0.6 then perform private.award_xp(uid, 20, 'paper', p.id); end if;
  return r.id;
end $$;

create function public.get_paper_result(p_run uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user(); r public.paper_runs; p public.papers;
begin
  select * into r from public.paper_runs where id = p_run and user_id = uid and submitted_at is not null;
  if not found then return null; end if;
  select * into p from public.papers where id = r.paper_id;
  return jsonb_build_object('id', r.id, 'slug', p.slug, 'kind', p.kind, 'level', p.level, 'title', p.title, 'exam', p.exam, 'minutes', p.minutes,
    'correct', r.correct, 'total', r.total, 'answered', r.answered, 'submitted_at', r.submitted_at,
    'xp', coalesce((select x.amount from public.xp_events x where x.user_id = uid and x.reason = 'paper' and x.ref_id = p.id and x.created_at = r.submitted_at), 0),
    'seconds', extract(epoch from r.submitted_at - r.started_at)::int,
    'parts', p.parts, 'answers', case when p.kind = 'writing' then r.answers end,
    'questions', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'number', q.number, 'part', q.part, 'kind', q.kind, 'prompt', q.prompt, 'options', q.options,
        'given', coalesce(r.answers->>q.id::text, ''), 'correct', private.right_answer(r.answers->>q.id::text, q.accepted), 'answer', q.accepted[1], 'evidence', q.evidence) order by q.number)
      from public.paper_questions q where q.paper_id = p.id), '[]'::jsonb));
end $$;

-- Changed: reading and listening papers count in the skill overview.
create or replace function public.get_dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user(); today date := private.local_day(uid);
begin
  return jsonb_build_object(
    'today', today,
    'total_xp', (select coalesce(sum(amount), 0) from public.xp_events where user_id = uid),
    'activity', coalesce((select to_jsonb(d) - 'user_id' from public.daily_activity d where user_id = uid and day = today),
      jsonb_build_object('xp', 0, 'answered', 0, 'correct', 0, 'lessons_passed', 0, 'active_seconds', 0)),
    'week', (select jsonb_agg(jsonb_build_object('day', g::date, 'xp', coalesce(d.xp, 0),
        'seconds', coalesce(d.active_seconds, 0), 'active', coalesce(d.answered, 0) >= 5) order by g)
      from generate_series(today - 6, today, interval '1 day') g
      left join public.daily_activity d on d.user_id = uid and d.day = g::date),
    -- Consecutive active days ending today or yesterday; today still being empty does not break it.
    'streak', (with d as (select day, day + (row_number() over (order by day desc))::int as grp
        from public.daily_activity where user_id = uid and answered >= 5)
      select count(*) from d where grp = (select max(day) + 1 from d) and (select max(day) from d) >= today - 1),
    'skills', coalesce((select jsonb_object_agg(s.skill, jsonb_build_object('answered', s.n, 'accuracy', s.acc)) from (
        select u.skill, sum(u.n) n, round(sum(u.good)::numeric / sum(u.n), 3) acc from (
          select e.skill::text, count(*) n, count(*) filter (where a.is_correct) good from public.exercise_attempts a
            join public.exercises e on e.id = a.exercise_id
            where a.user_id = uid and a.created_at > now() - interval '30 days' group by e.skill
          union all
          select p.kind, sum(r.answered), sum(r.correct) from public.paper_runs r join public.papers p on p.id = r.paper_id
            where r.user_id = uid and r.submitted_at > now() - interval '30 days' and p.kind <> 'writing' and r.answered > 0 group by p.kind) u
        group by u.skill) s), '{}'::jsonb),
    'weak_topics', coalesce((select jsonb_agg(jsonb_build_object('topic', w.topic, 'wrong', w.wrong, 'answered', w.answered,
        'grammar', exists (select 1 from public.grammar_topics g where g.slug = w.topic and g.published)) order by w.wrong desc, w.topic)
      from (select * from private.weak_topics(uid) order by wrong desc, topic limit 3) w), '[]'::jsonb),
    'words', (select jsonb_build_object('due', count(*) filter (where not known and due_at <= now()), 'total', count(*) filter (where not known),
        'strong', count(*) filter (where stability >= 30)) from public.review_cards where user_id = uid),
    'challenge', private.challenge(uid),
    'assessment', (select jsonb_build_object('level', estimated_level, 'confidence', confidence,
        'skill_profile', skill_profile, 'completed_at', completed_at)
      from public.assessments where user_id = uid and completed_at is not null order by completed_at desc limit 1)
  );
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['get_papers()', 'start_paper(text)', 'get_paper(text)', 'save_paper(uuid, jsonb)', 'submit_paper(uuid, jsonb)', 'get_paper_result(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
