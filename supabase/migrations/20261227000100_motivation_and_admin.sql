-- Missions, achievements, a voluntary weekly league, friends, staff roles, statistics.
-- No client role can read any of these tables; everything goes through functions.

create table public.user_achievements (
  user_id uuid not null references public.profiles (id) on delete cascade,
  key text not null, earned_at timestamptz not null default now(),
  primary key (user_id, key)
);
-- Exists only for learners who chose a nickname. Their real name is never shown to others.
create table public.social_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  nickname text not null, code text not null unique,
  in_league boolean not null default false,
  tries_day date, tries int not null default 0,
  created_at timestamptz not null default now()
);
create table public.league_places (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.social_profiles (user_id) on delete cascade,
  week date not null, tier int not null check (tier between 1 and 5), grp int not null,
  unique (user_id, week)
);
create index league_places_group on public.league_places (week, tier, grp);
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null references public.social_profiles (user_id) on delete cascade,
  receiver uuid not null references public.social_profiles (user_id) on delete cascade,
  accepted_at timestamptz, created_at timestamptz not null default now(),
  check (sender <> receiver)
);
create unique index friendships_pair on public.friendships (least(sender, receiver), greatest(sender, receiver));
create index friendships_receiver on public.friendships (receiver);
create table public.nickname_reports (
  reporter uuid not null references public.profiles (id) on delete cascade,
  target uuid not null references public.social_profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (reporter, target)
);
create index nickname_reports_target on public.nickname_reports (target);
create table public.user_roles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  role text not null check (role in ('admin', 'editor', 'analyst'))
);
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid references public.profiles (id) on delete set null,
  action text not null, detail jsonb not null default '{}', created_at timestamptz not null default now()
);
create unique index xp_events_mission on public.xp_events (user_id, ref_id) where reason = 'mission';
create index xp_events_created on public.xp_events (user_id, created_at);
create index audit_log_actor on public.audit_log (actor);

do $$ declare t text; begin
  foreach t in array array['user_achievements', 'social_profiles', 'league_places', 'friendships', 'nickname_reports', 'user_roles', 'audit_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop;
end $$;

-- Missions ---------------------------------------------------------------------------------------

create function private.streaks(p_user uuid, out current int, out best int) language sql stable set search_path = '' as $$
  with d as (select day, day - (row_number() over (order by day))::int as grp from public.daily_activity where user_id = p_user and answered >= 5),
  g as (select max(day) as last, count(*)::int as n from d group by grp)
  select coalesce(max(n) filter (where last >= private.local_day(p_user) - 1), 0), coalesce(max(n), 0) from g
$$;

-- Which kinds of practice were done since a day began. Counted from results stored by the server.
create function private.practice_kinds(p_user uuid, p_day date) returns int language sql stable set search_path = '' as $$
  with t as (select (p_day::timestamp at time zone p.timezone) as at from public.profiles p where p.id = p_user)
  select (exists (select 1 from public.lesson_runs r, t where r.user_id = p_user and r.finished_at >= t.at))::int
    + (exists (select 1 from public.practice_sets r, t where r.user_id = p_user and r.finished_at >= t.at))::int
    + (exists (select 1 from public.review_log r, t where r.user_id = p_user and r.created_at >= t.at))::int
    + (exists (select 1 from public.paper_runs r, t where r.user_id = p_user and r.submitted_at >= t.at and r.answered > 0))::int
    + (exists (select 1 from public.speaking_attempts r, t where r.user_id = p_user and r.created_at >= t.at))::int
$$;

create function private.missions(p_user uuid) returns table (key text, period text, starts date, goal int, progress int, reward int)
language sql stable set search_path = '' as $$
  with p as (select daily_minutes, timezone, private.local_day(p_user) as day, date_trunc('week', private.local_day(p_user))::date as week from public.profiles where id = p_user),
  t as (select coalesce(sum(d.active_seconds) filter (where d.day = p.day), 0) / 60 as minutes,
      count(*) filter (where d.answered >= 5) as days, coalesce(sum(d.lessons_passed), 0) as lessons
    from p left join public.daily_activity d on d.user_id = p_user and d.day between p.week and p.day),
  pp as (select count(distinct r.paper_id) as n from p, public.paper_runs r where r.user_id = p_user and r.submitted_at >= (p.week::timestamp at time zone p.timezone) and r.answered >= coalesce(r.total, 2) / 2.0),
  rv as (select count(*) as n from p, public.review_log l where l.user_id = p_user and l.grade > 1 and l.created_at >= (p.week::timestamp at time zone p.timezone))
  select 'minutes', 'day', p.day, least(p.daily_minutes, 20)::int, t.minutes::int, 10 from p, t
  union all select 'variety', 'day', p.day, 2, private.practice_kinds(p_user, p.day), 10 from p
  union all select 'days', 'week', p.week, 4, t.days::int, 40 from p, t
  union all select 'papers', 'week', p.week, 2, pp.n::int, 40 from p, pp
  union all select 'words', 'week', p.week, 30, rv.n::int, 40 from p, rv
$$;
create function private.mission_ref(p_key text, p_starts date) returns uuid language sql immutable set search_path = '' as $$ select md5(p_key || p_starts::text)::uuid $$;

create function private.achievements(p_user uuid) returns table (key text, goal int, progress int) language sql stable set search_path = '' as $$
  with l as (select count(distinct lesson_id)::int n from public.lesson_runs where user_id = p_user and passed),
  s as (select best from private.streaks(p_user)),
  w as (select count(*)::int n, (count(*) filter (where stability >= 30))::int strong from public.review_cards where user_id = p_user and not known),
  g as (select count(distinct topic_id)::int n from public.practice_sets where user_id = p_user and is_check and passed),
  r as (select count(distinct r.paper_id) filter (where not p.exam and r.correct >= 0.6 * r.total)::int n,
      count(distinct r.paper_id) filter (where p.exam and r.answered >= coalesce(r.total, 2) / 2.0)::int mock
    from public.paper_runs r join public.papers p on p.id = r.paper_id where r.user_id = p_user and r.submitted_at is not null),
  k as (select count(*)::int n from public.speaking_attempts where user_id = p_user),
  a as (select count(*)::int n from public.assessments where user_id = p_user and completed_at is not null),
  x as (select coalesce(sum(amount), 0)::int n from public.xp_events where user_id = p_user)
  select v.* from l, s, w, g, r, k, a, x, lateral (values
    ('level_test', 1, a.n), ('lesson_1', 1, l.n), ('lesson_10', 10, l.n), ('lesson_25', 25, l.n), ('streak_3', 3, s.best), ('streak_7', 7, s.best), ('streak_30', 30, s.best),
    ('words_50', 50, w.n), ('strong_25', 25, w.strong), ('grammar_5', 5, g.n), ('grammar_15', 15, g.n), ('papers_5', 5, r.n), ('mock_3', 3, r.mock), ('speaking_10', 10, k.n), ('xp_1000', 1000, x.n), ('xp_5000', 5000, x.n)) v
$$;

create function public.get_missions() returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); fresh text[];
begin
  with n as (insert into public.user_achievements (user_id, key) select uid, a.key from private.achievements(uid) a where a.progress >= a.goal on conflict do nothing returning key)
  select array_agg(key) into fresh from n;
  return jsonb_build_object('challenge', private.challenge(uid), 'new', coalesce(to_jsonb(fresh), '[]'::jsonb), 'streak', (select to_jsonb(s) from private.streaks(uid) s),
    'missions', (select jsonb_agg(jsonb_build_object('key', m.key, 'period', m.period, 'goal', m.goal, 'progress', least(m.progress, m.goal), 'reward', m.reward,
      'claimed', exists (select 1 from public.xp_events x where x.user_id = uid and x.reason = 'mission' and x.ref_id = private.mission_ref(m.key, m.starts)))) from private.missions(uid) m),
    -- Once earned, an achievement stays, whatever happens later.
    'achievements', (select jsonb_agg(jsonb_build_object('key', a.key, 'goal', a.goal, 'progress', least(a.progress, a.goal), 'earned_at', e.earned_at) order by e.earned_at is null, e.earned_at, a.goal)
      from private.achievements(uid) a left join public.user_achievements e on e.user_id = uid and e.key = a.key));
end $$;
create function public.claim_mission(p_key text) returns int language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); m record;
begin
  select * into m from private.missions(uid) x where x.key = p_key;
  if not found or m.progress < m.goal then raise exception 'mission_not_done'; end if;
  return private.award_xp(uid, m.reward, 'mission', private.mission_ref(m.key, m.starts));
end $$;

-- League and friends -----------------------------------------------------------------------------

create function private.new_code() returns text language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + get_byte(b, i) % 31, 1), '') from (select uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid()) as b) r, unnest(array[0, 1, 2, 3, 4, 5, 10, 11]) i
$$;
-- The league week is the same for everyone and follows Tashkent time.
create function private.league_week() returns date language sql stable set search_path = '' as $$ select date_trunc('week', now() at time zone 'Asia/Tashkent')::date $$;
create function private.week_xp(p_user uuid, p_week date) returns int language sql stable set search_path = '' as $$
  select coalesce(sum(amount), 0)::int from public.xp_events where user_id = p_user
    and created_at >= p_week::timestamp at time zone 'Asia/Tashkent' and created_at < (p_week + 7)::timestamp at time zone 'Asia/Tashkent'
$$;

create function public.save_social(p_nickname text, p_league boolean) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); nick text := regexp_replace(trim(p_nickname), '\s+', ' ', 'g');
begin
  -- Letters, digits and a few signs. Long numbers are refused so that nobody posts a phone number.
  if nick is null or nick !~ '^[[:alnum:]][[:alnum:] _.ʻʼ''-]{1,18}[[:alnum:]]$' or nick ~ '(\d[ _.-]*){5}' then raise exception 'bad_nickname'; end if;
  insert into public.social_profiles (user_id, nickname, code, in_league) values (uid, nick, private.new_code(), coalesce(p_league, false))
    on conflict (user_id) do update set nickname = excluded.nickname, in_league = excluded.in_league;
  if not coalesce(p_league, false) then delete from public.league_places where user_id = uid; end if;
end $$;
-- Removes the nickname, league places and every friendship.
create function public.leave_social() returns void language plpgsql security definer set search_path = '' as $$
begin delete from public.social_profiles where user_id = private.require_user(); end $$;

create function private.join_league(p_user uuid) returns public.league_places language plpgsql set search_path = '' as $$
declare wk date := private.league_week(); me public.league_places; old public.league_places; t int := 1; g int; place int; n int;
begin
  select * into me from public.league_places where user_id = p_user and week = wk;
  if found then return me; end if;
  select * into old from public.league_places where user_id = p_user and week < wk order by week desc limit 1;
  if found then
    -- The first three of a group of at least five move up. Nobody is ever moved down.
    select count(*), 1 + count(*) filter (where private.week_xp(o.user_id, old.week) > private.week_xp(p_user, old.week)) into n, place
      from public.league_places o where o.week = old.week and o.tier = old.tier and o.grp = old.grp;
    t := case when n >= 5 and place <= 3 and private.week_xp(p_user, old.week) > 0 then least(5, old.tier + 1) else old.tier end;
  end if;
  perform pg_advisory_xact_lock(hashtext('league'), t);
  select l.grp into g from public.league_places l where l.week = wk and l.tier = t group by l.grp having count(*) < 20 order by l.grp limit 1;
  if g is null then select coalesce(max(l.grp), 0) + 1 into g from public.league_places l where l.week = wk and l.tier = t; end if;
  insert into public.league_places (user_id, week, tier, grp) values (p_user, wk, t, g) on conflict (user_id, week) do nothing;
  select * into me from public.league_places where user_id = p_user and week = wk;
  return me;
end $$;

create function public.get_social() returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); s public.social_profiles; me public.league_places; wk date := private.league_week();
begin
  select * into s from public.social_profiles where user_id = uid;
  if not found then return null; end if;
  if s.in_league then me := private.join_league(uid); end if;
  return jsonb_build_object('nickname', s.nickname, 'code', s.code, 'in_league', s.in_league,
    'league', case when me.id is not null then jsonb_build_object('tier', me.tier, 'ends', wk + 7, 'rows', (
      select jsonb_agg(jsonb_build_object('id', r.id, 'nickname', r.nickname, 'xp', r.xp, 'me', r.user_id = uid, 'place', r.place) order by r.place, r.nickname) from (
        select l.id, l.user_id, p.nickname, private.week_xp(l.user_id, wk) as xp, rank() over (order by private.week_xp(l.user_id, wk) desc) as place
        from public.league_places l join public.social_profiles p on p.user_id = l.user_id where l.week = wk and l.tier = me.tier and l.grp = me.grp) r)) end,
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'nickname', p.nickname, 'xp', private.week_xp(p.user_id, wk), 'streak', (select current from private.streaks(p.user_id))) order by p.nickname)
      from public.friendships f join public.social_profiles p on p.user_id = case when f.sender = uid then f.receiver else f.sender end
      where uid in (f.sender, f.receiver) and f.accepted_at is not null), '[]'::jsonb),
    'received', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'nickname', p.nickname) order by f.created_at) from public.friendships f join public.social_profiles p on p.user_id = f.sender where f.receiver = uid and f.accepted_at is null), '[]'::jsonb),
    'sent', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'nickname', p.nickname) order by f.created_at) from public.friendships f join public.social_profiles p on p.user_id = f.receiver where f.sender = uid and f.accepted_at is null), '[]'::jsonb));
end $$;

-- Returns 'sent', 'accepted' (they had already asked), 'already', 'not_found', 'full' or 'limit'. A wrong code is not an error, so the attempt is counted.
create function public.add_friend(p_code text) returns text language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); s public.social_profiles; other uuid; f public.friendships; today date := private.local_day(uid);
begin
  select * into s from public.social_profiles where user_id = uid for update;
  if not found then raise exception 'no_nickname'; end if;
  if s.tries_day = today and s.tries >= 20 then return 'limit'; end if;
  update public.social_profiles set tries = case when tries_day = today then tries + 1 else 1 end, tries_day = today where user_id = uid;
  select user_id into other from public.social_profiles where code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) and user_id <> uid;
  if other is null then return 'not_found'; end if;
  select * into f from public.friendships where least(sender, receiver) = least(uid, other) and greatest(sender, receiver) = greatest(uid, other) for update;
  if found then
    if f.receiver = uid and f.accepted_at is null then update public.friendships set accepted_at = now() where id = f.id; return 'accepted'; end if;
    return 'already';
  end if;
  if (select count(*) from public.friendships where uid in (sender, receiver)) >= 50 or (select count(*) from public.friendships where other in (sender, receiver)) >= 50 then return 'full'; end if;
  insert into public.friendships (sender, receiver) values (uid, other) on conflict do nothing;
  return 'sent';
end $$;
create function public.accept_friend(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin update public.friendships set accepted_at = now() where id = p_id and receiver = private.require_user() and accepted_at is null; end $$;
-- Also declines or withdraws a request.
create function public.remove_friend(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin delete from public.friendships where id = p_id and uid in (sender, receiver); end $$;
-- A new code stops the old one from working.
create function public.renew_friend_code() returns void language plpgsql security definer set search_path = '' as $$
begin update public.social_profiles set code = private.new_code() where user_id = private.require_user(); end $$;
-- p_id is a place in the reporter's own league group, or one of their friendships.
create function public.report_nickname(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user(); other uuid;
begin
  select o.user_id into other from public.league_places o join public.league_places m on m.user_id = uid and (m.week, m.tier, m.grp) = (o.week, o.tier, o.grp) where o.id = p_id;
  if other is null then select case when sender = uid then receiver else sender end into other from public.friendships where id = p_id and uid in (sender, receiver); end if;
  if other is null or other = uid then return; end if;
  insert into public.nickname_reports (reporter, target) values (uid, other) on conflict do nothing;
end $$;

-- Staff ------------------------------------------------------------------------------------------
-- The first administrator is added in the SQL editor:
--   insert into public.user_roles select id, 'admin' from auth.users where email = '...';

create function private.require_role(variadic p_roles text[]) returns uuid language plpgsql stable set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  if not exists (select 1 from public.user_roles where user_id = uid and role = any (p_roles)) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return uid;
end $$;
create function private.audit(p_actor uuid, p_action text, p_detail jsonb) returns void language sql set search_path = '' as $$
  insert into public.audit_log (actor, action, detail) values (p_actor, p_action, p_detail)
$$;

create function public.my_role() returns text language sql stable security definer set search_path = '' as $$ select role from public.user_roles where user_id = auth.uid() $$;

-- Totals only. No function gives staff a list of learners or anyone's learning record.
create function public.admin_stats() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Tashkent')::date;
begin
  perform private.require_role('admin', 'analyst', 'editor');
  return jsonb_build_object(
    'learners', (select count(*) from public.profiles), 'onboarded', (select count(*) from public.profiles where onboarded_at is not null),
    'tested', (select count(distinct user_id) from public.assessments where completed_at is not null),
    'active7', (select count(distinct user_id) from public.daily_activity where day > today - 7 and answered > 0), 'active30', (select count(distinct user_id) from public.daily_activity where day > today - 30 and answered > 0),
    'days', (select jsonb_agg(jsonb_build_object('day', g::date, 'new', (select count(*) from public.profiles where (created_at at time zone 'Asia/Tashkent')::date = g::date),
      'active', (select count(*) from public.daily_activity where day = g::date and answered > 0)) order by g) from generate_series(today - 13, today, interval '1 day') g),
    -- Of learners who joined 14 to 60 days ago: how many practised again in their second week.
    'cohort', (select jsonb_build_object('joined', count(*), 'back', count(*) filter (where exists (select 1 from public.daily_activity d where d.user_id = p.id and d.answered > 0
      and d.day between (p.created_at at time zone p.timezone)::date + 7 and (p.created_at at time zone p.timezone)::date + 13))) from public.profiles p where p.created_at between now() - interval '60 days' and now() - interval '14 days'),
    'month', jsonb_build_object('lessons', (select count(*) from public.lesson_runs where finished_at > now() - interval '30 days' and passed), 'reviews', (select count(*) from public.review_log where created_at > now() - interval '30 days'),
      'papers', (select count(*) from public.paper_runs where submitted_at > now() - interval '30 days'), 'speaking', (select count(*) from public.speaking_attempts where created_at > now() - interval '30 days')),
    'levels', (select coalesce(jsonb_object_agg(l, n), '{}'::jsonb) from (select coalesce(path_level, self_level, 'A0') l, count(*) n from public.profiles group by 1) x),
    'ai', (select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'status', status, 'n', n) order by kind, status), '[]'::jsonb) from (select kind, status, count(*) n from public.ai_requests where created_at > now() - interval '7 days' group by kind, status) x),
    'hard', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (select coalesce(l.title, g.slug) as source, e.prompt, count(*) as answers, round(avg(a.is_correct::int), 2) as accuracy
      from public.exercise_attempts a join public.exercises e on e.id = a.exercise_id left join public.lessons l on l.id = e.lesson_id left join public.grammar_topics g on g.id = e.grammar_topic_id
      where a.created_at > now() - interval '90 days' group by 1, 2, e.id having count(*) >= 10 order by 4, 3 desc limit 10) x));
end $$;

create function public.admin_content() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_role('admin', 'editor');
  return (select jsonb_agg(jsonb_build_object('kind', kind, 'slug', slug, 'title', title, 'level', level, 'published', published) order by kind, level, position) from (
    select 'lesson' kind, l.slug, l.title, m.level, l.published, l.position::int from public.lessons l join public.units u on u.id = l.unit_id join public.modules m on m.id = u.module_id
    union all select 'grammar', slug, null, level, published, position::int from public.grammar_topics
    union all select 'paper', slug, title, level, published, position from public.papers) x);
end $$;
create function public.admin_publish(p_kind text, p_slug text, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_role('admin', 'editor'); n int;
begin
  if p_kind = 'lesson' then update public.lessons set published = p_on where slug = p_slug;
  elsif p_kind = 'grammar' then update public.grammar_topics set published = p_on where slug = p_slug;
  elsif p_kind = 'paper' then update public.papers set published = p_on where slug = p_slug;
  else raise exception 'invalid'; end if;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'invalid'; end if;
  perform private.audit(uid, 'publish', jsonb_build_object('kind', p_kind, 'slug', p_slug, 'on', p_on));
end $$;

create function public.admin_reports() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_role('admin', 'editor');
  return coalesce((select jsonb_agg(jsonb_build_object('code', code, 'nickname', nickname, 'reports', n) order by n desc) from (
    select s.code, s.nickname, count(*) n from public.nickname_reports r join public.social_profiles s on s.user_id = r.target group by s.code, s.nickname) x), '[]'::jsonb);
end $$;
create function public.admin_nickname(p_code text, p_reset boolean) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_role('admin', 'editor'); s public.social_profiles;
begin
  select * into s from public.social_profiles where code = p_code;
  if not found then return; end if;
  delete from public.nickname_reports where target = s.user_id;
  if p_reset then update public.social_profiles set nickname = 'Learner ' || (1000 + floor(random() * 9000))::int where user_id = s.user_id; end if;
  perform private.audit(uid, case when p_reset then 'nickname_reset' else 'nickname_kept' end, jsonb_build_object('nickname', s.nickname));
end $$;

create function public.admin_settings() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_role('admin');
  return jsonb_build_object('limits', (select jsonb_object_agg(kind, per_day) from private.ai_limits), 'shared', (select jsonb_build_object('day', shared_per_day, 'minute', shared_per_minute) from private.ai_settings),
    'staff', coalesce((select jsonb_agg(jsonb_build_object('email', u.email, 'role', r.role, 'me', r.user_id = auth.uid()) order by r.role, u.email) from public.user_roles r join auth.users u on u.id = r.user_id), '[]'::jsonb),
    'log', coalesce((select jsonb_agg(jsonb_build_object('at', l.created_at, 'action', l.action, 'detail', l.detail, 'email', u.email) order by l.id desc) from (select * from public.audit_log order by id desc limit 30) l left join auth.users u on u.id = l.actor), '[]'::jsonb));
end $$;
create function public.admin_ai_limits(p_limits jsonb, p_day int, p_minute int) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_role('admin');
begin
  if not coalesce(p_day between 0 and 100000 and p_minute between 0 and 1000, false) or exists (select 1 from jsonb_each_text(p_limits) v where v.value !~ '^\d{1,3}$') then raise exception 'invalid'; end if;
  update private.ai_limits l set per_day = (p_limits->>l.kind)::int where p_limits ? l.kind;
  update private.ai_settings set shared_per_day = p_day, shared_per_minute = p_minute;
  perform private.audit(uid, 'ai_limits', jsonb_build_object('limits', p_limits, 'day', p_day, 'minute', p_minute));
end $$;
-- p_role null removes the role. Nobody can change their own role, so at least one administrator always remains.
create function public.admin_role(p_email text, p_role text) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_role('admin'); other uuid;
begin
  select id into other from auth.users where lower(email) = lower(trim(p_email)) and email_confirmed_at is not null;
  if other is null then raise exception 'person_not_found'; end if;
  if other = uid then raise exception 'own_role'; end if;
  if p_role is null then delete from public.user_roles where user_id = other;
  else insert into public.user_roles (user_id, role) values (other, p_role) on conflict (user_id) do update set role = excluded.role; end if;
  perform private.audit(uid, 'role', jsonb_build_object('role', p_role, 'user', other));
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['get_missions()', 'claim_mission(text)', 'save_social(text, boolean)', 'leave_social()', 'get_social()', 'add_friend(text)', 'accept_friend(uuid)', 'remove_friend(uuid)', 'renew_friend_code()', 'report_nickname(uuid)',
    'my_role()', 'admin_stats()', 'admin_content()', 'admin_publish(text, text, boolean)', 'admin_reports()', 'admin_nickname(text, boolean)', 'admin_settings()', 'admin_ai_limits(jsonb, int, int)', 'admin_role(text, text)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
