-- Learning engine. Public functions are the only write path for learning results.
-- All of them identify the learner from the JWT (auth.uid()), never from an argument.

create function private.require_user() returns uuid language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  return auth.uid();
end $$;

create function private.local_day(p_user uuid) returns date language sql stable set search_path = '' as $$
  select (now() at time zone p.timezone)::date from public.profiles p where p.id = p_user
$$;

create function private.record_activity(
  p_user uuid, p_xp int default 0, p_answered int default 0, p_correct int default 0,
  p_lessons int default 0, p_seconds int default 0
) returns void language sql set search_path = '' as $$
  insert into public.daily_activity as d (user_id, day, xp, answered, correct, lessons_passed, active_seconds)
  values (p_user, private.local_day(p_user), p_xp, p_answered, p_correct, p_lessons, p_seconds)
  on conflict (user_id, day) do update set
    xp = d.xp + excluded.xp, answered = d.answered + excluded.answered, correct = d.correct + excluded.correct,
    lessons_passed = d.lessons_passed + excluded.lessons_passed, active_seconds = d.active_seconds + excluded.active_seconds
$$;

-- Returns the XP actually granted: a repeat of a one-time reward grants 0.
create function private.award_xp(p_user uuid, p_amount int, p_reason text, p_ref uuid default null)
returns int language plpgsql set search_path = '' as $$
declare n int;
begin
  insert into public.xp_events (user_id, amount, reason, ref_id, day)
  values (p_user, p_amount, p_reason, p_ref, private.local_day(p_user)) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return 0; end if;
  perform private.record_activity(p_user, p_xp => p_amount);
  return p_amount;
end $$;

-- Case, spacing, apostrophe style and closing punctuation never decide correctness.
create function private.normalise_answer(p text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(lower(trim(translate(p, '’‘ʼʻ`´', ''''''''''''''))), '\s+', ' ', 'g'), '\s*[.!?]+$', '')
$$;

-- ------------------------------------------------------------ learning path
-- Single definition of "unlocked": levels below the learner's are open; inside the
-- learner's level each lesson opens when every earlier one has been passed.
create function public.get_path() returns table (
  lesson_id uuid, slug text, title text, objective jsonb, minutes smallint, level public.cefr_level,
  unit_title text, ord bigint, passed boolean, in_progress boolean, best_score numeric, unlocked boolean
) language sql stable security definer set search_path = '' as $$
  with me as (
    select id, coalesce(path_level, self_level, 'A0'::public.cefr_level) as lvl from public.profiles where id = auth.uid()
  ), l as (
    select ls.id, ls.slug, ls.title, ls.objective, ls.minutes, m.level, u.title as unit_title,
      row_number() over (order by m.level, m.position, u.position, ls.position) as ord,
      exists (select 1 from public.lesson_runs r where r.user_id = me.id and r.lesson_id = ls.id and r.passed) as passed,
      exists (select 1 from public.lesson_runs r where r.user_id = me.id and r.lesson_id = ls.id and r.finished_at is null
        and exists (select 1 from public.exercise_attempts a where a.run_id = r.id)) as in_progress,
      (select max(r.correct::numeric / nullif(r.total, 0)) from public.lesson_runs r
        where r.user_id = me.id and r.lesson_id = ls.id and r.finished_at is not null) as best_score,
      me.lvl
    from me cross join public.lessons ls
    join public.units u on u.id = ls.unit_id
    join public.modules m on m.id = u.module_id
    join public.courses c on c.id = m.course_id
    where ls.published and c.published
  )
  select id, slug, title, objective, minutes, level, unit_title, ord, passed, in_progress, best_score,
    passed or level < lvl or (level = lvl and coalesce(
      bool_and(passed) over (partition by level order by ord rows between unbounded preceding and 1 preceding), true))
  from l order by ord
$$;

create function public.start_lesson(p_lesson uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); run public.lesson_runs;
begin
  if not exists (select 1 from public.get_path() p where p.lesson_id = p_lesson and p.unlocked) then
    raise exception 'lesson_locked' using errcode = 'P0001';
  end if;
  insert into public.lesson_runs (user_id, lesson_id) values (uid, p_lesson)
    on conflict (user_id, lesson_id) where finished_at is null do nothing;
  -- Time away from an unfinished lesson is not study time.
  update public.lesson_runs set last_event_at = now()
    where user_id = uid and lesson_id = p_lesson and finished_at is null returning * into run;
  return jsonb_build_object('run_id', run.id, 'answered', coalesce((
    select jsonb_agg(jsonb_build_object('exercise_id', a.exercise_id, 'correct', a.is_correct) order by a.id)
    from public.exercise_attempts a where a.run_id = run.id), '[]'::jsonb));
end $$;

create function public.submit_answer(p_run uuid, p_exercise uuid, p_answer text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); run public.lesson_runs; key public.exercise_answers; ok boolean; secs int;
begin
  if p_answer is null or trim(p_answer) = '' or char_length(p_answer) > 300 then
    raise exception 'invalid_answer' using errcode = '22023';
  end if;
  select * into run from public.lesson_runs where id = p_run and user_id = uid for update;
  if not found then raise exception 'run_not_found' using errcode = 'P0002'; end if;
  select k.* into key from public.exercise_answers k join public.exercises e on e.id = k.exercise_id
    where k.exercise_id = p_exercise and e.lesson_id = run.lesson_id;
  if not found then raise exception 'exercise_not_found' using errcode = 'P0002'; end if;

  -- A double tap or a retry after a dropped connection returns the first result.
  select a.is_correct into ok from public.exercise_attempts a where a.run_id = run.id and a.exercise_id = p_exercise;
  if not found then
    if run.finished_at is not null then raise exception 'run_finished' using errcode = 'P0001'; end if;
    ok := private.normalise_answer(p_answer) in (select private.normalise_answer(x) from unnest(key.accepted) x);
    secs := least(90, greatest(0, extract(epoch from now() - run.last_event_at)))::int;
    insert into public.exercise_attempts (run_id, user_id, exercise_id, answer, is_correct, active_seconds)
      values (run.id, uid, p_exercise, p_answer, ok, secs);
    update public.lesson_runs set last_event_at = now() where id = run.id;
    perform private.record_activity(uid, p_answered => 1, p_correct => ok::int, p_seconds => secs);
  end if;
  return jsonb_build_object('correct', ok, 'answer', key.accepted[1], 'feedback', key.feedback);
end $$;

create function public.finish_lesson(p_run uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user(); run public.lesson_runs; n_total int; n_done int; n_ok int;
  ok boolean; xp int := 0; first_pass boolean := false; lvl public.cefr_level; new_level public.cefr_level;
begin
  select * into run from public.lesson_runs where id = p_run and user_id = uid for update;
  if not found then raise exception 'run_not_found' using errcode = 'P0002'; end if;
  select count(*) into n_total from public.exercises where lesson_id = run.lesson_id;
  select count(*), count(*) filter (where is_correct) into n_done, n_ok from public.exercise_attempts where run_id = run.id;

  if run.finished_at is null then
    if n_total = 0 or n_done < n_total then raise exception 'lesson_incomplete' using errcode = 'P0001'; end if;
    ok := n_ok::numeric / n_total >= 0.7;
    update public.lesson_runs set finished_at = now(), correct = n_ok, total = n_total, passed = ok where id = run.id;
    if ok then
      xp := private.award_xp(uid, 20 + 2 * n_ok, 'lesson_first_pass', run.lesson_id);
      first_pass := xp > 0;
      if not first_pass then xp := private.award_xp(uid, 5, 'lesson_revision', run.lesson_id); end if;
      perform private.record_activity(uid, p_lessons => 1);

      -- Passing every lesson of the current level opens the next one. This moves the
      -- path only; the CEFR estimate changes solely through an assessment.
      select coalesce(path_level, self_level, 'A0') into lvl from public.profiles where id = uid;
      if first_pass and lvl < 'C2' and not exists (select 1 from public.get_path() p where p.level = lvl and not p.passed)
         and exists (select 1 from public.get_path() p where p.level = lvl and p.lesson_id = run.lesson_id) then
        select min(v) into new_level from unnest(enum_range(null::public.cefr_level)) v where v > lvl;
        update public.profiles set path_level = new_level where id = uid;
      end if;
    end if;
  else
    ok := run.passed;
  end if;
  return jsonb_build_object('correct', n_ok, 'total', n_total, 'passed', ok, 'xp', xp, 'opened_level', new_level,
    'weak_topics', coalesce((select jsonb_agg(distinct e.topic) from public.exercise_attempts a
      join public.exercises e on e.id = a.exercise_id where a.run_id = run.id and not a.is_correct), '[]'::jsonb));
end $$;

-- ---------------------------------------------------------- daily challenge
-- One target per day, scaled to the learner's chosen study time and checked
-- against recorded activity. Rotates between accuracy and lesson goals.
create function private.challenge(p_user uuid) returns jsonb language sql stable set search_path = '' as $$
  with p as (select daily_minutes, private.local_day(p_user) as day from public.profiles where id = p_user),
  a as (select coalesce(max(d.correct), 0) as correct, coalesce(max(d.lessons_passed), 0) as lessons
        from public.daily_activity d, p where d.user_id = p_user and d.day = p.day)
  select case when extract(doy from p.day)::int % 2 = 0
    then jsonb_build_object('kind', 'correct_answers', 'goal', case when daily_minutes < 15 then 8 when daily_minutes < 30 then 12 else 20 end, 'progress', a.correct)
    else jsonb_build_object('kind', 'pass_lessons', 'goal', case when daily_minutes < 20 then 1 when daily_minutes < 45 then 2 else 3 end, 'progress', a.lessons)
  end || jsonb_build_object('reward', 15, 'claimed',
    exists (select 1 from public.xp_events x where x.user_id = p_user and x.day = p.day and x.reason = 'daily_challenge'))
  from p, a
$$;

create function public.claim_daily_challenge() returns int language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); c jsonb := private.challenge(uid);
begin
  if (c->>'progress')::int < (c->>'goal')::int then raise exception 'challenge_incomplete' using errcode = 'P0001'; end if;
  return private.award_xp(uid, (c->>'reward')::int, 'daily_challenge');
end $$;

-- ---------------------------------------------------------------- dashboard
create function public.get_dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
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
        select e.skill, count(*) n, round(avg(a.is_correct::int), 3) acc from public.exercise_attempts a
        join public.exercises e on e.id = a.exercise_id
        where a.user_id = uid and a.created_at > now() - interval '30 days' group by e.skill) s), '{}'::jsonb),
    -- Mistakes that keep returning: wrong at least twice in 30 days and still under 70% on the last five tries.
    'weak_topics', coalesce((select jsonb_agg(jsonb_build_object('topic', w.topic, 'wrong', w.wrong, 'answered', w.n,
        'lesson_slug', w.slug) order by w.wrong desc, w.topic) from (
        select t.topic, count(*) n, count(*) filter (where not t.is_correct) wrong, min(t.slug) slug from (
          select e.topic, a.is_correct, l.slug, row_number() over (partition by e.topic order by a.id desc) rn
          from public.exercise_attempts a join public.exercises e on e.id = a.exercise_id
          join public.lessons l on l.id = e.lesson_id
          where a.user_id = uid and a.created_at > now() - interval '30 days') t
        group by t.topic
        having count(*) filter (where not t.is_correct) >= 2 and avg(t.is_correct::int) filter (where t.rn <= 5) < 0.7
        order by 3 desc limit 3) w), '[]'::jsonb),
    'challenge', private.challenge(uid),
    'assessment', (select jsonb_build_object('level', estimated_level, 'confidence', confidence,
        'skill_profile', skill_profile, 'completed_at', completed_at)
      from public.assessments where user_id = uid and completed_at is not null order by completed_at desc limit 1)
  );
end $$;

-- ----------------------------------------------------- adaptive placement test
-- Three-parameter logistic model with fixed slope (1.7) and guessing (0.25).
-- Ability is estimated on a grid; each next item is the unused one closest to the
-- current estimate in the least-tested skill. "I don't know" counts as incorrect.
create function private.p_correct(theta numeric, b numeric) returns numeric language sql immutable set search_path = '' as $$
  select 0.25 + 0.75 / (1 + exp(-1.7 * (theta - b)))
$$;
create function private.theta_level(theta numeric) returns public.cefr_level language sql immutable set search_path = '' as $$
  select (case when theta < -2 then 'A0' when theta < -1 then 'A1' when theta < 0 then 'A2'
    when theta < 1 then 'B1' when theta < 2 then 'B2' else 'C1' end)::public.cefr_level
$$;
create function private.placement_posterior(p_assessment uuid) returns table (theta numeric, p numeric)
language sql stable set search_path = '' as $$
  with prior as (
    -- Weakly informed by the learner's own estimate so the first questions are not absurd.
    select case coalesce(pr.self_level, 'A2') when 'A0' then -2.5 when 'A1' then -1.5 when 'A2' then -0.5
      when 'B1' then 0.5 when 'B2' then 1.5 else 2.3 end as mu
    from public.assessments a join public.profiles pr on pr.id = a.user_id where a.id = p_assessment
  ), g as (select x::numeric as t from generate_series(-4, 4, 0.2) x),
  raw as (
    select g.t, -((g.t - prior.mu) ^ 2) / (2 * 1.5 ^ 2) + coalesce((
      select sum(ln(case when r.is_correct then private.p_correct(g.t, i.difficulty) else 1 - private.p_correct(g.t, i.difficulty) end))
      from public.assessment_responses r join public.placement_items i on i.id = r.item_id
      where r.assessment_id = p_assessment), 0) as ll
    from g, prior
  ), w as (select t, exp(ll - max(ll) over ()) as w from raw)
  select t, w / sum(w) over () from w
$$;

create function private.placement_next(p_assessment uuid) returns uuid language sql volatile set search_path = '' as $$
  with th as (select sum(theta * p) as theta from private.placement_posterior(p_assessment)),
  used as (select i.skill, count(*) n from public.assessment_responses r
    join public.placement_items i on i.id = r.item_id where r.assessment_id = p_assessment group by i.skill)
  select i.id from public.placement_items i cross join th left join used u on u.skill = i.skill
  where i.active and (i.skill <> 'listening' or (select a.with_audio from public.assessments a where a.id = p_assessment))
    and not exists (select 1 from public.assessment_responses r where r.assessment_id = p_assessment and r.item_id = i.id)
  order by coalesce(u.n, 0),
    abs(i.difficulty - th.theta) + 0.5 * (select count(*) from public.assessment_responses r
      join public.assessments a on a.id = p_assessment where r.user_id = a.user_id and r.item_id = i.id),
    random()
  limit 1
$$;

-- What the browser may see of an item: everything except the key and its level.
create function private.placement_view(p_assessment uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('assessment_id', a.id, 'done', false, 'max', 20,
    'number', (select count(*) + 1 from public.assessment_responses r where r.assessment_id = a.id),
    'item', jsonb_build_object('id', i.id, 'skill', i.skill, 'passage', i.passage, 'audio_text', i.audio_text,
      'prompt', i.prompt, 'options', i.options))
  from public.assessments a join public.placement_items i on i.id = a.current_item_id where a.id = p_assessment
$$;

create function public.start_placement(p_audio boolean default true) returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); aid uuid;
begin
  select id into aid from public.assessments where user_id = uid and completed_at is null;
  if aid is null then
    if exists (select 1 from public.assessments where user_id = uid and completed_at > now() - interval '7 days') then
      raise exception 'placement_cooldown' using errcode = 'P0001';
    end if;
    insert into public.assessments (user_id, with_audio) values (uid, coalesce(p_audio, true)) on conflict do nothing returning id into aid;
    if aid is null then select id into aid from public.assessments where user_id = uid and completed_at is null; end if;
  end if;
  update public.assessments set current_item_id = coalesce(current_item_id, private.placement_next(aid)), last_event_at = now() where id = aid;
  return private.placement_view(aid);
end $$;

create function public.answer_placement(p_assessment uuid, p_item uuid, p_choice smallint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); a public.assessments; it public.placement_items; ok boolean; n int;
  m numeric; se numeric; lvl public.cefr_level; conf numeric;
begin
  select * into a from public.assessments where id = p_assessment and user_id = uid for update;
  if not found then raise exception 'assessment_not_found' using errcode = 'P0002'; end if;
  if a.completed_at is not null then return jsonb_build_object('done', true); end if;
  -- A repeated submit for an earlier question just returns the current one.
  if a.current_item_id is distinct from p_item then return private.placement_view(a.id); end if;
  select * into it from public.placement_items where id = p_item;
  if p_choice is not null and p_choice not between 0 and jsonb_array_length(it.options) - 1 then
    raise exception 'invalid_choice' using errcode = '22023';
  end if;
  ok := coalesce(p_choice = it.correct_index, false);
  insert into public.assessment_responses (assessment_id, item_id, user_id, choice, is_correct) values (a.id, p_item, uid, p_choice, ok);
  perform private.record_activity(uid, p_answered => 1, p_correct => ok::int,
    p_seconds => least(120, greatest(0, extract(epoch from now() - a.last_event_at)))::int);

  select sum(theta * p) into m from private.placement_posterior(a.id);
  select sqrt(sum(p * (theta - m) ^ 2)) into se from private.placement_posterior(a.id);
  select count(*) into n from public.assessment_responses where assessment_id = a.id;
  if n < 20 and not (n >= 12 and se < 0.42) then
    update public.assessments set current_item_id = private.placement_next(a.id), last_event_at = now(), theta = m, standard_error = se where id = a.id;
    return private.placement_view(a.id);
  end if;

  lvl := private.theta_level(m);
  select sum(p) into conf from private.placement_posterior(a.id) where private.theta_level(theta) = lvl;
  update public.assessments set completed_at = now(), last_event_at = now(), current_item_id = null, theta = m,
    standard_error = se, estimated_level = lvl, confidence = conf,
    -- Per skill: how far results were above or below what the overall estimate predicts.
    skill_profile = (select jsonb_object_agg(s.skill, jsonb_build_object('answered', s.n, 'delta', s.d)) from (
      select i.skill, count(*) n, round(avg(r.is_correct::int - private.p_correct(m, i.difficulty)), 3) d
      from public.assessment_responses r join public.placement_items i on i.id = r.item_id
      where r.assessment_id = a.id group by i.skill) s)
  where id = a.id;
  -- A retake never takes away ground already earned on the path.
  update public.profiles set path_level = greatest(coalesce(path_level, 'A0'), lvl) where id = uid;
  return jsonb_build_object('done', true);
end $$;

-- --------------------------------------------------------------- privileges
revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.get_path(), public.start_lesson(uuid), public.submit_answer(uuid, uuid, text),
  public.finish_lesson(uuid), public.claim_daily_challenge(), public.get_dashboard(), public.start_placement(boolean),
  public.answer_placement(uuid, uuid, smallint) from public, anon;
grant execute on function public.get_path(), public.start_lesson(uuid), public.submit_answer(uuid, uuid, text),
  public.finish_lesson(uuid), public.claim_daily_challenge(), public.get_dashboard(), public.start_placement(boolean),
  public.answer_placement(uuid, uuid, smallint) to authenticated;
