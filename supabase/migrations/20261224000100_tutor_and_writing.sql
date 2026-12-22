-- AI tutor conversations, writing feedback, and the quota and cost log behind both.
--
-- The app calls these functions as the learner, so nothing here trusts what it is told about
-- usage: a request is counted, and its highest possible cost reserved, BEFORE the AI provider is
-- called. Reporting the result can only lower that cost. Saved feedback affects only the
-- learner's own pages: it never changes a level, unlocks a lesson or sets the amount of XP.

alter table public.profiles add column ai_consent_at timestamptz; -- set only through accept_ai()

create table private.ai_settings (
  only_row boolean primary key default true check (only_row),
  monthly_budget_usd numeric not null default 20 check (monthly_budget_usd >= 0)
);
insert into private.ai_settings default values;

create table private.ai_limits (
  kind text primary key check (kind in ('tutor', 'report', 'writing')),
  per_day int not null check (per_day >= 0),
  reserve_usd numeric not null check (reserve_usd > 0) -- the most one request can cost
);
insert into private.ai_limits values ('tutor', 40, 0.12), ('report', 5, 0.35), ('writing', 5, 0.5);
revoke all on private.ai_settings, private.ai_limits from public, anon, authenticated;

create table public.ai_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null references private.ai_limits (kind),
  ref_id uuid not null, -- the conversation or text; kept after the learner deletes it
  status text not null default 'started' check (status in ('started', 'ok', 'failed', 'refused')),
  model text,
  input_tokens int, cached_tokens int, output_tokens int, latency_ms int,
  cost_usd numeric not null,
  day date not null,
  created_at timestamptz not null default now()
);
create index ai_requests_user on public.ai_requests (user_id, day, kind);
create index ai_requests_ref on public.ai_requests (ref_id, created_at);
create index ai_requests_month on public.ai_requests (created_at);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  scenario text not null check (scenario ~ '^[a-z]{1,20}$'),
  mode text not null check (mode in ('immediate', 'after', 'natural', 'exam')),
  level public.cefr_level not null,
  focus jsonb not null, -- topics and words to bring in, fixed at the start
  report jsonb,
  started_at timestamptz not null default now(),
  last_event_at timestamptz not null default now(),
  ended_at timestamptz
);
create index conversations_user on public.conversations (user_id, started_at desc);

create table public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  role text not null check (role in ('learner', 'tutor')),
  body text not null check (char_length(body) between 1 and 8000),
  created_at timestamptz not null default now()
);
create index messages_conversation on public.messages (conversation_id, id);

create table public.writings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  category text not null check (category in ('sentences', 'paragraph', 'essay', 'email', 'report', 'academic', 'business', 'ielts1', 'ielts2')),
  task text not null check (char_length(task) between 1 and 1500),
  body text not null check (char_length(body) between 1 and 5000),
  words int not null,
  level public.cefr_level not null,
  feedback jsonb,
  created_at timestamptz not null default now()
);
create index writings_user on public.writings (user_id, created_at desc);

create table public.ai_mistakes (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  conversation_id uuid references public.conversations (id) on delete cascade,
  writing_id uuid references public.writings (id) on delete cascade,
  topic text not null references public.grammar_topics (slug) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  check (num_nonnulls(conversation_id, writing_id) = 1)
);
create index ai_mistakes_user on public.ai_mistakes (user_id, created_at);

create unique index xp_events_tutor on public.xp_events (user_id, day) where reason = 'tutor_session';
create unique index xp_events_writing on public.xp_events (user_id, day) where reason = 'writing';

do $$ declare t text; begin
  foreach t in array array['ai_requests', 'conversations', 'messages', 'writings', 'ai_mistakes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from public, anon, authenticated', t);
  end loop;
end $$;
-- Learners can delete what they wrote. Everything else goes through the functions below.
grant select (id, user_id), delete on public.conversations, public.writings to authenticated;
create policy own_conversations_read on public.conversations for select to authenticated using (user_id = (select auth.uid()));
create policy own_conversations_delete on public.conversations for delete to authenticated using (user_id = (select auth.uid()));
create policy own_writings_read on public.writings for select to authenticated using (user_id = (select auth.uid()));
create policy own_writings_delete on public.writings for delete to authenticated using (user_id = (select auth.uid()));

-- ------------------------------------------------------------ quota and cost
create function public.accept_ai() returns void language sql security definer set search_path = '' as $$
  update public.profiles set ai_consent_at = coalesce(ai_consent_at, now()) where id = private.require_user()
$$;

create function private.begin_ai(p_user uuid, p_kind text, p_ref uuid) returns uuid language plpgsql set search_path = '' as $$
declare lim private.ai_limits; today date := private.local_day(p_user); used int; tried int; rid uuid;
begin
  -- One learner's requests are checked one at a time, so parallel calls cannot pass the limit together.
  perform 1 from public.profiles where id = p_user and ai_consent_at is not null for update;
  if not found then raise exception 'ai_consent'; end if;
  select * into lim from private.ai_limits where kind = p_kind;
  select count(*) filter (where status <> 'failed'), count(*) into used, tried
    from public.ai_requests where user_id = p_user and kind = p_kind and day = today;
  -- Failed calls are given back, but only up to half the limit again.
  if used >= lim.per_day or tried >= lim.per_day * 1.5 then raise exception 'ai_daily_limit'; end if;
  if (select count(*) from public.ai_requests where user_id = p_user and created_at > now() - interval '1 minute') >= 10
    or exists (select 1 from public.ai_requests where ref_id = p_ref and status = 'started' and created_at > now() - interval '3 minutes')
  then raise exception 'ai_busy'; end if;
  if (select coalesce(sum(cost_usd), 0) from public.ai_requests where created_at >= date_trunc('month', now())) + lim.reserve_usd
    > (select monthly_budget_usd from private.ai_settings) then raise exception 'ai_budget'; end if;
  insert into public.ai_requests (user_id, kind, ref_id, cost_usd, day) values (p_user, p_kind, p_ref, lim.reserve_usd, today) returning id into rid;
  return rid;
end $$;

-- Null cost means unknown: the reserved amount stays.
create function public.finish_ai(p_request uuid, p_status text, p_model text, p_input int, p_cached int, p_output int, p_cost numeric, p_ms int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_status not in ('ok', 'failed', 'refused') then raise exception 'bad_status'; end if;
  update public.ai_requests set status = p_status, model = left(p_model, 80), input_tokens = p_input, cached_tokens = p_cached,
    output_tokens = p_output, latency_ms = p_ms, cost_usd = least(cost_usd, greatest(0, coalesce(p_cost, cost_usd)))
  where id = p_request and user_id = private.require_user() and status = 'started';
end $$;

create function private.ai_left(p_user uuid, p_kind text) returns int language sql stable set search_path = '' as $$
  select greatest(0, l.per_day - (select count(*) from public.ai_requests r where r.user_id = p_user and r.kind = p_kind
    and r.day = private.local_day(p_user) and r.status <> 'failed'))::int from private.ai_limits l where l.kind = p_kind
$$;

-- An open request of this learner, for the function that saves its result.
create function private.open_request(p_user uuid, p_request uuid, p_kind text) returns uuid language plpgsql set search_path = '' as $$
declare r uuid;
begin
  select ref_id into r from public.ai_requests where id = p_request and user_id = p_user and kind = p_kind and status = 'started' for update;
  if not found then raise exception 'request_not_found' using errcode = 'P0002'; end if;
  return r;
end $$;

-- Grammar that went wrong in at least two different conversations or texts in 30 days.
create function private.recurring(p_user uuid) returns table (topic text, times bigint) language sql stable set search_path = '' as $$
  select m.topic, count(*) from public.ai_mistakes m where m.user_id = p_user and m.created_at > now() - interval '30 days'
  group by m.topic having count(distinct coalesce(m.conversation_id, m.writing_id)) >= 2 order by 2 desc, 1 limit 3
$$;

create function private.log_mistakes(p_user uuid, p_conversation uuid, p_writing uuid, p_topics text[]) returns void language sql set search_path = '' as $$
  insert into public.ai_mistakes (user_id, conversation_id, writing_id, topic)
  select p_user, p_conversation, p_writing, x from unnest(p_topics[1:20]) x where exists (select 1 from public.grammar_topics g where g.slug = x and g.published)
$$;

-- ------------------------------------------------------------- conversations
create function public.start_conversation(p_scenario text, p_mode text, p_opening text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); cid uuid;
begin
  if (select ai_consent_at from public.profiles where id = uid) is null then raise exception 'ai_consent'; end if;
  if (select count(*) from public.conversations where user_id = uid and started_at > now() - interval '1 day') >= 30 then raise exception 'ai_daily_limit'; end if;
  insert into public.conversations (user_id, scenario, mode, level, focus)
  select uid, p_scenario, p_mode, coalesce(p.path_level, p.self_level, 'A0'), jsonb_build_object(
    'goals', p.goals,
    'topics', coalesce((select jsonb_agg(distinct x.topic) from (select topic from private.recurring(uid)
      union select w.topic from private.weak_topics(uid) w join public.grammar_topics g on g.slug = w.topic) x), '[]'::jsonb),
    'words', coalesce((select jsonb_agg(x.headword) from (select i.headword from public.review_cards c join public.vocab_items i on i.id = c.item_id
      where c.user_id = uid and not c.known order by c.due_at limit 6) x), '[]'::jsonb))
  from public.profiles p where p.id = uid returning id into cid;
  insert into public.messages (conversation_id, role, body) values (cid, 'tutor', p_opening);
  return cid;
end $$;

-- Stores the learner's message, counts the request and returns what the tutor needs to answer.
-- A null body asks again for a reply that failed.
create function public.send_message(p_conversation uuid, p_body text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); c public.conversations; last_role text; rid uuid;
begin
  select * into c from public.conversations where id = p_conversation and user_id = uid for update;
  if not found then raise exception 'conversation_not_found' using errcode = 'P0002'; end if;
  if c.ended_at is not null then raise exception 'conversation_ended'; end if;
  select role into last_role from public.messages where conversation_id = c.id order by id desc limit 1;
  if (p_body is null) <> (last_role = 'learner') then raise exception 'not_your_turn'; end if;
  if p_body is not null then
    if char_length(trim(p_body)) not between 1 and 1000 then raise exception 'bad_length'; end if;
    if (select count(*) from public.messages where conversation_id = c.id and role = 'learner') >= 40 then raise exception 'conversation_full'; end if;
  end if;
  rid := private.begin_ai(uid, 'tutor', c.id);
  if p_body is not null then
    insert into public.messages (conversation_id, role, body) values (c.id, 'learner', trim(p_body));
    -- A message counts as an answer for the active day. It is not marked right or wrong.
    perform private.record_activity(uid, p_answered => 1, p_seconds => least(90, extract(epoch from now() - c.last_event_at)::int));
    update public.conversations set last_event_at = now() where id = c.id;
  end if;
  return jsonb_build_object('request', rid, 'scenario', c.scenario, 'mode', c.mode, 'level', c.level, 'focus', c.focus,
    'messages', (select jsonb_agg(jsonb_build_object('role', role, 'body', body) order by id) from public.messages where conversation_id = c.id));
end $$;

create function public.save_reply(p_request uuid, p_body text) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); cid uuid := private.open_request(uid, p_request, 'tutor');
begin
  perform 1 from public.conversations where id = cid and ended_at is null for update;
  if not found then raise exception 'conversation_ended'; end if;
  if (select role from public.messages where conversation_id = cid order by id desc limit 1) <> 'learner' then raise exception 'not_your_turn'; end if;
  insert into public.messages (conversation_id, role, body) values (cid, 'tutor', p_body);
end $$;

create function public.begin_report(p_conversation uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); c public.conversations;
begin
  select * into c from public.conversations where id = p_conversation and user_id = uid for update;
  if not found then raise exception 'conversation_not_found' using errcode = 'P0002'; end if;
  if c.ended_at is not null then raise exception 'conversation_ended'; end if;
  if (select count(*) from public.messages where conversation_id = c.id and role = 'learner') < 3 then raise exception 'too_short'; end if;
  return jsonb_build_object('request', private.begin_ai(uid, 'report', c.id), 'scenario', c.scenario, 'mode', c.mode, 'level', c.level,
    'messages', (select jsonb_agg(jsonb_build_object('role', role, 'body', body) order by id) from public.messages where conversation_id = c.id));
end $$;

create function public.save_report(p_request uuid, p_report jsonb, p_topics text[]) returns int language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); cid uuid := private.open_request(uid, p_request, 'report');
begin
  if pg_column_size(p_report) > 40000 then raise exception 'too_large'; end if;
  update public.conversations set report = p_report, ended_at = now() where id = cid and ended_at is null;
  if not found then raise exception 'conversation_ended'; end if;
  perform private.log_mistakes(uid, cid, null, p_topics);
  return case when (select count(*) from public.messages where conversation_id = cid and role = 'learner') >= 5
    then private.award_xp(uid, 15, 'tutor_session', cid) else 0 end;
end $$;

create function public.get_tutor() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  return jsonb_build_object('consent', (select ai_consent_at is not null from public.profiles where id = uid),
    'left', private.ai_left(uid, 'tutor'),
    'recurring', coalesce((select jsonb_agg(jsonb_build_object('topic', topic, 'times', times)) from private.recurring(uid)), '[]'::jsonb),
    'conversations', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'scenario', x.scenario, 'started_at', x.started_at, 'ended', x.ended_at is not null,
      'messages', (select count(*) from public.messages m where m.conversation_id = x.id and m.role = 'learner')) order by x.started_at desc)
      from (select * from public.conversations where user_id = uid order by started_at desc limit 20) x), '[]'::jsonb));
end $$;

create function public.get_conversation(p_conversation uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.id, 'scenario', c.scenario, 'mode', c.mode, 'level', c.level, 'report', c.report, 'ended', c.ended_at is not null,
    'left', private.ai_left(c.user_id, 'tutor'),
    'messages', (select jsonb_agg(jsonb_build_object('role', role, 'body', body) order by id) from public.messages where conversation_id = c.id))
  from public.conversations c where c.id = p_conversation and c.user_id = private.require_user()
$$;

-- ------------------------------------------------------------------ writing
create function public.submit_writing(p_category text, p_task text, p_body text, p_seconds int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); w public.writings; rid uuid; n int := coalesce(array_length(regexp_split_to_array(trim(p_body), '\s+'), 1), 0);
begin
  if n < 5 then raise exception 'too_short'; end if;
  insert into public.writings (user_id, category, task, body, words, level)
  select uid, p_category, trim(p_task), trim(p_body), n, coalesce(path_level, self_level, 'A0') from public.profiles where id = uid returning * into w;
  rid := private.begin_ai(uid, 'writing', w.id); -- over the limit, the text is not stored either and stays in the learner's editor
  -- A text counts as one active day's practice (5 answers).
  perform private.record_activity(uid, p_answered => 5, p_seconds => least(2700, greatest(0, p_seconds)));
  return jsonb_build_object('request', rid, 'id', w.id, 'category', w.category, 'task', w.task, 'body', w.body, 'words', w.words, 'level', w.level);
end $$;

create function public.retry_writing(p_writing uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); w public.writings;
begin
  select * into w from public.writings where id = p_writing and user_id = uid and feedback is null for update;
  if not found then raise exception 'writing_not_found' using errcode = 'P0002'; end if;
  return jsonb_build_object('request', private.begin_ai(uid, 'writing', w.id), 'id', w.id, 'category', w.category, 'task', w.task, 'body', w.body,
    'words', w.words, 'level', w.level);
end $$;

create function public.save_feedback(p_request uuid, p_feedback jsonb, p_topics text[]) returns int language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); wid uuid := private.open_request(uid, p_request, 'writing'); n int;
begin
  if pg_column_size(p_feedback) > 60000 then raise exception 'too_large'; end if;
  update public.writings set feedback = p_feedback where id = wid and feedback is null returning words into n;
  if not found then raise exception 'writing_not_found' using errcode = 'P0002'; end if;
  perform private.log_mistakes(uid, null, wid, p_topics);
  return case when n >= 20 then private.award_xp(uid, 15, 'writing', wid) else 0 end;
end $$;

create function public.get_writings() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  return jsonb_build_object('consent', (select ai_consent_at is not null from public.profiles where id = uid),
    'left', private.ai_left(uid, 'writing'),
    'recurring', coalesce((select jsonb_agg(jsonb_build_object('topic', topic, 'times', times)) from private.recurring(uid)), '[]'::jsonb),
    'texts', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'category', x.category, 'words', x.words, 'created_at', x.created_at,
      'start', left(x.body, 90), 'checked', x.feedback is not null) order by x.created_at desc)
      from (select * from public.writings where user_id = uid order by created_at desc limit 20) x), '[]'::jsonb));
end $$;

create function public.get_writing(p_writing uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', id, 'category', category, 'task', task, 'body', body, 'words', words, 'level', level, 'feedback', feedback, 'created_at', created_at)
  from public.writings where id = p_writing and user_id = private.require_user()
$$;

revoke execute on all functions in schema private from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['accept_ai()', 'finish_ai(uuid, text, text, int, int, int, numeric, int)', 'start_conversation(text, text, text)',
    'send_message(uuid, text)', 'save_reply(uuid, text)', 'begin_report(uuid)', 'save_report(uuid, jsonb, text[])', 'get_tutor()', 'get_conversation(uuid)',
    'submit_writing(text, text, text, int)', 'retry_writing(uuid)', 'save_feedback(uuid, jsonb, text[])', 'get_writings()', 'get_writing(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
