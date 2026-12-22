-- Stage 2 functions. Same rule as before: results are written only here, for auth.uid().

-- --------------------------------------------------------- memory scheduling
-- FSRS-4.5 with its published default weights. Stability is the number of days after
-- which recall is expected to be 90%, so it doubles as the next interval.
create function private.fsrs(p_s numeric, p_d numeric, p_elapsed numeric, p_grade int, out s numeric, out d numeric)
language plpgsql immutable set search_path = '' as $$
declare
  w constant numeric[] := array[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755];
  r numeric;
begin
  if p_s is null then
    s := w[p_grade];
    d := w[5] - (p_grade - 3) * w[6];
  else
    r := power(1 + 19.0 / 81 * p_elapsed / p_s, -0.5);
    d := w[8] * w[5] + (1 - w[8]) * (p_d - w[7] * (p_grade - 3));
    if p_grade = 1 then
      s := least(p_s, w[12] * power(p_d, -w[13]) * (power(p_s + 1, w[14]) - 1) * exp(w[15] * (1 - r)));
    else
      s := p_s * (1 + exp(w[9]) * (11 - p_d) * power(p_s, -w[10]) * (exp(w[11] * (1 - r)) - 1)
        * case p_grade when 2 then w[16] when 4 then w[17] else 1 end);
    end if;
  end if;
  s := least(3650, greatest(0.1, s));
  d := least(10, greatest(1, d));
end $$;

-- Lengthens or shortens intervals for this learner once 20 spaced reviews show how
-- their real recall compares with the 90% the schedule aims for.
create function private.retention_factor(p_user uuid) returns numeric language sql stable set search_path = '' as $$
  select case when count(*) < 20 then 1
    else least(1.5, greatest(0.6, ln(0.9) / ln(least(0.98, greatest(0.3, avg((grade > 1)::int)))))) end
  from (select grade from public.review_log where user_id = p_user and elapsed_days >= 1 order by id desc limit 200) x
$$;

create function private.new_word_limit(p_minutes int) returns int language sql immutable set search_path = '' as $$
  select case when p_minutes < 15 then 5 when p_minutes < 30 then 10 else 15 end
$$;
create function private.new_words_left(p_user uuid) returns int language sql stable set search_path = '' as $$
  select greatest(0, private.new_word_limit(p.daily_minutes) - (select count(*) from public.review_cards c
    where c.user_id = p.id and c.source = 'chosen' and not c.known
      and (c.created_at at time zone p.timezone)::date = private.local_day(p.id)))::int
  from public.profiles p where p.id = p_user
$$;

-- Everything a learner may see about a word once it is being taught or has been answered.
create function private.word_json(i public.vocab_items) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('term', i.headword, 'kind', i.kind, 'level', i.level, 'topic', i.topic, 'definition', i.definition,
    'uz', i.translation->>'uz', 'ru', i.translation->>'ru', 'example', i.example, 'synonyms', i.synonyms,
    'antonyms', i.antonyms, 'family', i.family, 'collocations', i.collocations)
$$;
create function private.card_json(c public.review_cards) returns jsonb language sql stable set search_path = '' as $$
  select case when c.item_id is null then jsonb_build_object('term', c.custom_term, 'kind', null, 'level', null, 'topic', null,
      'definition', null, 'uz', c.custom_translation, 'ru', c.custom_translation, 'example', c.custom_example,
      'synonyms', '[]'::jsonb, 'antonyms', '[]'::jsonb, 'family', '[]'::jsonb, 'collocations', '[]'::jsonb)
    else (select private.word_json(i) from public.vocab_items i where i.id = c.item_id) end
$$;

create function public.get_new_words(p_topic text default null) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.require_user(); lvl public.cefr_level;
begin
  select coalesce(path_level, self_level, 'A0') into lvl from public.profiles where id = uid;
  return coalesce((select jsonb_agg(x.w) from (
    select private.word_json(i) || jsonb_build_object('id', i.id) as w from public.vocab_items i
    where i.published and (p_topic is null or i.topic = p_topic)
      and not exists (select 1 from public.review_cards c where c.user_id = uid and c.item_id = i.id)
    -- The learner's own level first, then easier words, then the next level up.
    order by case when i.level <= lvl then 0 else 1 end,
      case when i.level <= lvl then -array_position(enum_range(null::public.cefr_level), i.level)
        else array_position(enum_range(null::public.cefr_level), i.level) end, random()
    limit least(5, private.new_words_left(uid))) x), '[]'::jsonb);
end $$;

create function public.add_word(p_item uuid, p_known boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  perform 1 from public.profiles where id = uid for update;  -- serialises the daily limit
  if not coalesce(p_known, false) and private.new_words_left(uid) = 0 then
    raise exception 'daily_word_limit' using errcode = 'P0001';
  end if;
  insert into public.review_cards (user_id, item_id, known)
    select uid, i.id, coalesce(p_known, false) from public.vocab_items i where i.id = p_item and i.published
    on conflict do nothing;
end $$;

create function public.create_collection(p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); r uuid;
begin
  if (select count(*) from public.collections where user_id = uid) >= 50 then raise exception 'limit_reached' using errcode = 'P0001'; end if;
  insert into public.collections (user_id, name) values (uid, trim(p_name))
    on conflict (user_id, name) do update set name = excluded.name returning id into r;
  return r;
end $$;

create function public.add_custom_word(p_collection uuid, p_term text, p_translation text, p_example text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  if not exists (select 1 from public.collections where id = p_collection and user_id = uid) then
    raise exception 'collection_not_found' using errcode = 'P0002';
  end if;
  if (select count(*) from public.review_cards where user_id = uid and custom_term is not null) >= 2000 then
    raise exception 'limit_reached' using errcode = 'P0001';
  end if;
  insert into public.review_cards (user_id, collection_id, custom_term, custom_translation, custom_example, source)
    values (uid, p_collection, trim(p_term), trim(p_translation), nullif(trim(p_example), ''), 'own');
end $$;

-- Young cards are recognised among four meanings; established ones are typed from memory.
create function private.review_mode(c public.review_cards) returns text language sql immutable set search_path = '' as $$
  select case when c.item_id is null or coalesce(c.stability, 0) >= 3 then 'type' else 'choice' end
$$;

create function public.get_review_queue() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  return coalesce((select jsonb_agg(q.card order by q.due_at) from (
    select c.due_at, jsonb_build_object('card_id', c.id, 'mode', private.review_mode(c)) || case private.review_mode(c)
      when 'choice' then jsonb_build_object('term', i.headword, 'options', (
        select jsonb_agg(jsonb_build_object('id', o.id, 'en', o.definition, 'uz', o.translation->>'uz', 'ru', o.translation->>'ru') order by random())
        from (select i.id, i.definition, i.translation union all
          (select v.id, v.definition, v.translation from public.vocab_items v
            where v.id <> i.id and v.published and v.translation->>'uz' <> i.translation->>'uz' and v.translation->>'ru' <> i.translation->>'ru'
              and not (v.headword = any (i.synonyms))
            order by (v.kind = i.kind) desc, abs(array_position(enum_range(null::public.cefr_level), v.level)
              - array_position(enum_range(null::public.cefr_level), i.level)), random() limit 3)) o))
      else jsonb_build_object('en', i.definition, 'uz', coalesce(i.translation->>'uz', c.custom_translation),
        'ru', coalesce(i.translation->>'ru', c.custom_translation), 'hint', left(coalesce(i.headword, c.custom_term), 1),
        'cloze', regexp_replace(i.example, '\[.+?\]', '___')) end as card
    from public.review_cards c left join public.vocab_items i on i.id = c.item_id
    where c.user_id = uid and not c.known and c.due_at <= now() + interval '2 minutes'
    order by c.due_at limit 20) q), '[]'::jsonb);
end $$;

create function public.answer_review(p_card uuid, p_answer text, p_ms int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); c public.review_cards; i public.vocab_items; m text; ok boolean; g int;
  ms int := least(120000, greatest(0, coalesce(p_ms, 0))); el numeric; ns numeric; nd numeric; days numeric; xp int := 0;
begin
  if char_length(coalesce(p_answer, '')) > 120 then raise exception 'invalid_answer' using errcode = '22023'; end if;
  select * into c from public.review_cards where id = p_card and user_id = uid and not known for update;
  if not found then raise exception 'card_not_found' using errcode = 'P0002'; end if;
  -- A double submit must not count as a second successful review.
  if c.due_at > now() + interval '2 minutes' then raise exception 'not_due' using errcode = 'P0001'; end if;
  select * into i from public.vocab_items where id = c.item_id;
  m := private.review_mode(c);
  -- An empty answer means "I don't remember".
  ok := case when coalesce(trim(p_answer), '') = '' then false
    when m = 'choice' then p_answer = i.id::text
    else private.normalise_answer(p_answer) in (private.normalise_answer(coalesce(i.headword, c.custom_term)),
      private.normalise_answer(coalesce(substring(i.example from '\[(.+?)\]'), c.custom_term))) end;
  -- A right answer after long hesitation counts as hard and returns sooner. A fast one gets
  -- no bonus: speed alone does not show that a word will last.
  g := case when not ok then 1 when ms > case m when 'choice' then 12000 else 20000 end then 2 else 3 end;
  el := coalesce(extract(epoch from now() - c.last_review_at) / 86400, 0);
  select s, d into ns, nd from private.fsrs(c.stability, c.difficulty, el, g);
  days := greatest(1, round(ns * private.retention_factor(uid)));
  update public.review_cards set stability = ns, difficulty = nd, reps = reps + 1,
    lapses = lapses + (not ok and c.reps > 0)::int, last_review_at = now(),
    due_at = case when ok then now() + make_interval(days => days::int) else now() + interval '1 minute' end
    where id = c.id returning * into c;
  insert into public.review_log (user_id, card_id, mode, grade, elapsed_days, response_ms) values (uid, c.id, m, g, el, ms);
  perform private.record_activity(uid, p_answered => 1, p_correct => ok::int, p_seconds => least(60, ms / 1000));
  -- At most 100 XP a day from reviews, so adding and deleting words cannot farm it.
  if ok and (select count(*) from public.xp_events where user_id = uid and reason = 'word_review' and day = private.local_day(uid)) < 50 then
    xp := private.award_xp(uid, 2, 'word_review', c.id);
  end if;
  return jsonb_build_object('correct', ok, 'word', private.card_json(c), 'next_days', case when ok then days else 0 end, 'xp', xp);
end $$;

create function public.get_vocabulary() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  return jsonb_build_object(
    'due', (select count(*) from public.review_cards where user_id = uid and not known and due_at <= now()),
    'next_due', (select min(due_at) from public.review_cards where user_id = uid and not known and due_at > now()),
    'new_left', private.new_words_left(uid),
    'topics', coalesce((select jsonb_agg(jsonb_build_object('topic', t.topic, 'total', t.total, 'added', t.added) order by t.topic) from (
      select i.topic, count(*) total, count(c.id) added from public.vocab_items i
      left join public.review_cards c on c.item_id = i.id and c.user_id = uid where i.published group by i.topic) t), '[]'::jsonb),
    'collections', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name) order by k.created_at)
      from public.collections k where k.user_id = uid), '[]'::jsonb),
    'words', coalesce((select jsonb_agg(private.card_json(c) || jsonb_build_object('id', c.id, 'collection_id', c.collection_id,
        'source', c.source, 'due_at', c.due_at, 'lapses', c.lapses,
        'strength', case when c.known then 'known' when c.stability is null then 'new' when c.stability < 7 then 'learning'
          when c.stability < 30 then 'growing' else 'strong' end) order by c.created_at desc)
      from public.review_cards c where c.user_id = uid), '[]'::jsonb));
end $$;

-- ---------------------------------------------------------- grammar practice
create function public.get_grammar() returns table (slug text, level public.cefr_level, category text, title jsonb,
  answered bigint, recent_accuracy numeric, checked boolean)
language sql stable security definer set search_path = '' as $$
  select g.slug, g.level, g.category, g.title, a.n, a.acc,
    exists (select 1 from public.practice_sets s where s.user_id = auth.uid() and s.topic_id = g.id and s.is_check and s.passed)
  from public.grammar_topics g cross join lateral (
    select count(*) n, round(avg(ok) filter (where rn <= 10), 3) acc from (
      select t.is_correct::int ok, row_number() over (order by t.id desc) rn from public.exercise_attempts t
      join public.exercises e on e.id = t.exercise_id where t.user_id = auth.uid() and e.topic = g.slug) x) a
  where g.published order by g.level, g.position
$$;

-- Topics missed repeatedly in the last 30 days and still under 70% on the last five tries.
create function private.weak_topics(p_user uuid) returns table (topic text, wrong bigint, answered bigint)
language sql stable set search_path = '' as $$
  select t.topic, count(*) filter (where not t.is_correct), count(*) from (
    select e.topic, a.is_correct, row_number() over (partition by e.topic order by a.id desc) rn
    from public.exercise_attempts a join public.exercises e on e.id = a.exercise_id
    where a.user_id = p_user and a.created_at > now() - interval '30 days') t
  group by t.topic
  having count(*) filter (where not t.is_correct) >= 2 and avg(t.is_correct::int) filter (where t.rn <= 5) < 0.7
$$;

create function private.practice_view(p public.practice_sets) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('practice_id', p.id, 'is_check', p.is_check,
    'exercises', (select jsonb_agg(jsonb_build_object('id', e.id, 'position', x.n, 'kind', e.kind, 'prompt', e.prompt, 'options', e.options) order by x.n)
      from unnest(p.exercise_ids) with ordinality x(id, n) join public.exercises e on e.id = x.id),
    'answered', coalesce((select jsonb_agg(a.exercise_id) from public.exercise_attempts a where a.practice_id = p.id), '[]'::jsonb))
$$;

-- p_topic null: practise the learner's recurring mistakes. p_check: the topic's short test.
create function public.start_practice(p_topic text default null, p_check boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); g public.grammar_topics; p public.practice_sets; ids uuid[]; aim int; acc numeric;
begin
  if p_topic is not null then
    select * into g from public.grammar_topics where slug = p_topic and published;
    if not found then raise exception 'topic_not_found' using errcode = 'P0002'; end if;
  elsif p_check then raise exception 'topic_not_found' using errcode = 'P0002'; end if;
  perform 1 from public.profiles where id = uid for update;

  update public.practice_sets s set last_event_at = now() where s.id = (select o.id from public.practice_sets o
    where o.user_id = uid and o.topic_id is not distinct from g.id and o.is_check = p_check and o.finished_at is null
      and o.started_at > now() - interval '1 day' order by o.started_at desc limit 1) returning * into p;
  if found then return private.practice_view(p); end if;

  if p_check then
    select array_agg(id) into ids from (select id from public.exercises where grammar_topic_id = g.id order by random() limit 8) x;
  else
    -- Difficulty follows recent results on the topic.
    select avg(ok) into acc from (select a.is_correct::int ok from public.exercise_attempts a join public.exercises e on e.id = a.exercise_id
      where a.user_id = uid and e.topic = p_topic order by a.id desc limit 10) x;
    aim := case when acc is null or acc < 0.6 then 1 when acc < 0.85 then 2 else 3 end;
    with pool as (
      select e.id, e.topic, e.difficulty,
        (select a.is_correct from public.exercise_attempts a where a.user_id = uid and a.exercise_id = e.id order by a.id desc limit 1) as last_ok
      from public.exercises e
      where (case when p_topic is null then e.topic in (select w.topic from private.weak_topics(uid) w) else e.topic = p_topic end)
        -- Never preview a lesson the learner has not reached.
        and (e.grammar_topic_id is not null or exists (select 1 from public.exercise_attempts a where a.user_id = uid and a.exercise_id = e.id))
    ), ranked as (
      select id, difficulty, row_number() over (partition by topic order by
        -- Missed questions first, then unseen ones near the target difficulty, then known ones.
        case when last_ok is false then 0 when last_ok is null then 1 else 2 end, abs(difficulty - aim), random()) rn from pool
    ), picked as (select id, difficulty from ranked order by rn, random() limit 6)
    select array_agg(id order by difficulty, random()) into ids from picked;
  end if;
  if ids is null then raise exception 'nothing_to_practise' using errcode = 'P0001'; end if;
  insert into public.practice_sets (user_id, topic_id, is_check, exercise_ids) values (uid, g.id, p_check, ids) returning * into p;
  return private.practice_view(p);
end $$;

create function private.grade(p_exercise uuid, p_answer text) returns boolean language sql stable set search_path = '' as $$
  select private.normalise_answer(p_answer) in (select private.normalise_answer(x) from unnest(k.accepted) x)
  from public.exercise_answers k where k.exercise_id = p_exercise
$$;
-- A missed word goes straight into the learner's reviews.
create function private.collect_missed_word(p_user uuid, p_exercise uuid) returns void language sql set search_path = '' as $$
  insert into public.review_cards (user_id, item_id, source)
  select p_user, e.word_id, 'mistake' from public.exercises e where e.id = p_exercise and e.word_id is not null
  on conflict (user_id, item_id) do nothing
$$;

create function public.submit_practice(p_practice uuid, p_exercise uuid, p_answer text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); p public.practice_sets; key public.exercise_answers; ok boolean; secs int;
begin
  if p_answer is null or trim(p_answer) = '' or char_length(p_answer) > 300 then raise exception 'invalid_answer' using errcode = '22023'; end if;
  select * into p from public.practice_sets where id = p_practice and user_id = uid for update;
  if not found then raise exception 'practice_not_found' using errcode = 'P0002'; end if;
  if not p_exercise = any (p.exercise_ids) then raise exception 'exercise_not_found' using errcode = 'P0002'; end if;
  select a.is_correct into ok from public.exercise_attempts a where a.practice_id = p.id and a.exercise_id = p_exercise;
  if not found then
    if p.finished_at is not null then raise exception 'run_finished' using errcode = 'P0001'; end if;
    ok := private.grade(p_exercise, p_answer);
    secs := least(90, greatest(0, extract(epoch from now() - p.last_event_at)))::int;
    insert into public.exercise_attempts (practice_id, user_id, exercise_id, answer, is_correct, active_seconds)
      values (p.id, uid, p_exercise, p_answer, ok, secs);
    update public.practice_sets set last_event_at = now() where id = p.id;
    perform private.record_activity(uid, p_answered => 1, p_correct => ok::int, p_seconds => secs);
    if not ok then perform private.collect_missed_word(uid, p_exercise); end if;
  end if;
  if p.is_check then return jsonb_build_object('recorded', true); end if;  -- results come at the end
  select * into key from public.exercise_answers where exercise_id = p_exercise;
  return jsonb_build_object('correct', ok, 'answer', key.accepted[1], 'feedback', key.feedback);
end $$;

create function public.finish_practice(p_practice uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); p public.practice_sets; n int; done int; good int; ok boolean; xp int := 0;
begin
  select * into p from public.practice_sets where id = p_practice and user_id = uid for update;
  if not found then raise exception 'practice_not_found' using errcode = 'P0002'; end if;
  n := cardinality(p.exercise_ids);
  select count(*), count(*) filter (where is_correct) into done, good from public.exercise_attempts where practice_id = p.id;
  if done < n then raise exception 'lesson_incomplete' using errcode = 'P0001'; end if;
  ok := good::numeric / n >= case when p.is_check then 0.8 else 0.7 end;
  if p.finished_at is null then
    update public.practice_sets set finished_at = now(), correct = good, passed = ok where id = p.id;
    if ok then xp := case when p.is_check then private.award_xp(uid, 40, 'grammar_check', p.topic_id)
      else private.award_xp(uid, 10, 'practice', p.topic_id) end; end if;
  end if;
  return jsonb_build_object('correct', good, 'total', n, 'passed', ok, 'xp', xp, 'review', (
    select jsonb_agg(jsonb_build_object('prompt', e.prompt, 'given', a.answer, 'correct', a.is_correct, 'answer', k.accepted[1], 'feedback', k.feedback) order by a.id)
    from public.exercise_attempts a join public.exercises e on e.id = a.exercise_id join public.exercise_answers k on k.exercise_id = e.id
    where a.practice_id = p.id));
end $$;

-- ------------------------------------------------- updates to Stage 1 functions
-- Changed: a missed vocabulary question adds the word to the learner's reviews.
create or replace function public.submit_answer(p_run uuid, p_exercise uuid, p_answer text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); run public.lesson_runs; key public.exercise_answers; ok boolean; secs int;
begin
  if p_answer is null or trim(p_answer) = '' or char_length(p_answer) > 300 then raise exception 'invalid_answer' using errcode = '22023'; end if;
  select * into run from public.lesson_runs where id = p_run and user_id = uid for update;
  if not found then raise exception 'run_not_found' using errcode = 'P0002'; end if;
  select k.* into key from public.exercise_answers k join public.exercises e on e.id = k.exercise_id
    where k.exercise_id = p_exercise and e.lesson_id = run.lesson_id;
  if not found then raise exception 'exercise_not_found' using errcode = 'P0002'; end if;
  select a.is_correct into ok from public.exercise_attempts a where a.run_id = run.id and a.exercise_id = p_exercise;
  if not found then
    if run.finished_at is not null then raise exception 'run_finished' using errcode = 'P0001'; end if;
    ok := private.grade(p_exercise, p_answer);
    secs := least(90, greatest(0, extract(epoch from now() - run.last_event_at)))::int;
    insert into public.exercise_attempts (run_id, user_id, exercise_id, answer, is_correct, active_seconds)
      values (run.id, uid, p_exercise, p_answer, ok, secs);
    update public.lesson_runs set last_event_at = now() where id = run.id;
    perform private.record_activity(uid, p_answered => 1, p_correct => ok::int, p_seconds => secs);
    if not ok then perform private.collect_missed_word(uid, p_exercise); end if;
  end if;
  return jsonb_build_object('correct', ok, 'answer', key.accepted[1], 'feedback', key.feedback);
end $$;

-- Changed: every third day the challenge is about words, if the learner has enough to review.
create or replace function private.challenge(p_user uuid) returns jsonb language sql stable set search_path = '' as $$
  with p as (select daily_minutes, timezone, private.local_day(p_user) as day from public.profiles where id = p_user),
  a as (select coalesce(max(d.correct), 0) as correct, coalesce(max(d.lessons_passed), 0) as lessons
        from public.daily_activity d, p where d.user_id = p_user and d.day = p.day),
  r as (select l.card_id, bool_or(l.grade > 1) as ok from public.review_log l, p
        where l.user_id = p_user and l.created_at > now() - interval '2 days' and (l.created_at at time zone p.timezone)::date = p.day group by l.card_id),
  w as (select (select count(*) from r where ok) as done,
      -- Everything the learner can review today: already seen, due now, or still to be added.
      (select count(*) from r) + (select count(*) from public.review_cards c where c.user_id = p_user and not c.known and c.due_at <= now()
        and not exists (select 1 from r where r.card_id = c.id))
      + least(private.new_words_left(p_user), (select count(*) from public.vocab_items i where i.published
        and not exists (select 1 from public.review_cards c where c.user_id = p_user and c.item_id = i.id))) as possible)
  select case
    when extract(doy from p.day)::int % 3 = 1 then jsonb_build_object('kind', 'pass_lessons', 'goal', case when daily_minutes < 20 then 1 when daily_minutes < 45 then 2 else 3 end, 'progress', a.lessons)
    when extract(doy from p.day)::int % 3 = 2 and w.possible >= 5
      then jsonb_build_object('kind', 'review_words', 'goal', least(private.new_word_limit(daily_minutes), w.possible), 'progress', w.done)
    else jsonb_build_object('kind', 'correct_answers', 'goal', case when daily_minutes < 15 then 8 when daily_minutes < 30 then 12 else 20 end, 'progress', a.correct)
  end || jsonb_build_object('reward', 15, 'claimed',
    exists (select 1 from public.xp_events x where x.user_id = p_user and x.day = p.day and x.reason = 'daily_challenge'))
  from p, a, w
$$;

-- Changed: weak topics cover grammar practice too, and due words are counted.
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
        select e.skill, count(*) n, round(avg(a.is_correct::int), 3) acc from public.exercise_attempts a
        join public.exercises e on e.id = a.exercise_id
        where a.user_id = uid and a.created_at > now() - interval '30 days' group by e.skill) s), '{}'::jsonb),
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

-- Everything on the progress page is counted from stored activity. Recall is measured
-- only on reviews at least a day apart, so same-day repeats cannot inflate it.
create function public.get_progress() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user(); today date := private.local_day(uid);
begin
  return jsonb_build_object(
    'today', today,
    'days', (select jsonb_agg(jsonb_build_object('day', g::date, 'answered', coalesce(d.answered, 0), 'seconds', coalesce(d.active_seconds, 0)) order by g)
      from generate_series(date_trunc('week', today::timestamp)::date - 77, today, interval '1 day') g
      left join public.daily_activity d on d.user_id = uid and d.day = g::date),
    'totals', (select jsonb_build_object('answered', coalesce(sum(answered), 0), 'seconds', coalesce(sum(active_seconds), 0),
        'active_days', count(*) filter (where answered >= 5), 'xp', coalesce(sum(xp), 0)) from public.daily_activity where user_id = uid),
    'words', (select jsonb_build_object('learning', count(*) filter (where stability < 7), 'growing', count(*) filter (where stability >= 7 and stability < 30),
        'strong', count(*) filter (where stability >= 30), 'new', count(*) filter (where stability is null)) from public.review_cards where user_id = uid and not known),
    'recall', (select jsonb_build_object('reviews', count(*), 'rate', round(avg((grade > 1)::int), 3)) from public.review_log
      where user_id = uid and elapsed_days >= 1 and created_at > now() - interval '30 days'),
    'assessments', coalesce((select jsonb_agg(jsonb_build_object('level', estimated_level, 'confidence', confidence, 'completed_at', completed_at) order by completed_at desc)
      from public.assessments where user_id = uid and completed_at is not null), '[]'::jsonb));
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['get_new_words(text)','add_word(uuid, boolean)','create_collection(text)','add_custom_word(uuid, text, text, text)',
    'get_review_queue()','answer_review(uuid, text, int)','get_vocabulary()','get_grammar()','start_practice(text, boolean)',
    'submit_practice(uuid, uuid, text)','finish_practice(uuid)','get_dashboard()','get_progress()'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
