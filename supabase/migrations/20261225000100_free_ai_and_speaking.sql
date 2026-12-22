-- The default AI provider is now a free one, with a small quota that all learners share.
-- Its terms allow adults only, so consent now includes confirming that. Also: speaking practice history.

alter table public.profiles add column ai_adult_at timestamptz; -- set only through accept_ai()
update public.profiles set ai_consent_at = null; -- the earlier consent named another provider

alter table private.ai_settings
  add column shared_per_day int not null default 300 check (shared_per_day >= 0),
  add column shared_per_minute int not null default 10 check (shared_per_minute >= 0);
alter table private.ai_limits drop constraint ai_limits_kind_check, drop constraint ai_limits_reserve_usd_check,
  add constraint ai_limits_kind_check check (kind in ('tutor', 'report', 'writing', 'talk')),
  add constraint ai_limits_reserve_usd_check check (reserve_usd >= 0);
-- Nothing is reserved, because nothing is paid. Before using a paid provider, set real amounts here.
update private.ai_limits set reserve_usd = 0, per_day = case kind when 'tutor' then 12 else 2 end;
insert into private.ai_limits values ('talk', 12, 0);

drop function public.accept_ai();
create function public.accept_ai(p_adult boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_adult is not true then raise exception 'ai_consent'; end if;
  update public.profiles set ai_consent_at = now(), ai_adult_at = now() where id = private.require_user();
end $$;
create function public.withdraw_ai() returns void language sql security definer set search_path = '' as $$
  update public.profiles set ai_consent_at = null, ai_adult_at = null where id = private.require_user()
$$;

-- Changed: adults only, and a daily and per-minute limit for all learners together.
create or replace function private.begin_ai(p_user uuid, p_kind text, p_ref uuid) returns uuid language plpgsql set search_path = '' as $$
declare lim private.ai_limits; cfg private.ai_settings; today date := private.local_day(p_user); used int; tried int; rid uuid;
  -- The provider's day ends at midnight Pacific time.
  quota_day timestamptz := date_trunc('day', now() at time zone 'America/Los_Angeles') at time zone 'America/Los_Angeles';
begin
  perform 1 from public.profiles where id = p_user and ai_consent_at is not null and ai_adult_at is not null for update;
  if not found then raise exception 'ai_consent'; end if;
  select * into lim from private.ai_limits where kind = p_kind;
  select count(*) filter (where status <> 'failed'), count(*) into used, tried
    from public.ai_requests where user_id = p_user and kind = p_kind and day = today;
  if used >= lim.per_day or tried >= lim.per_day * 1.5 then raise exception 'ai_daily_limit'; end if;
  if (select count(*) from public.ai_requests where user_id = p_user and created_at > now() - interval '1 minute') >= 10
    or exists (select 1 from public.ai_requests where ref_id = p_ref and status = 'started' and created_at > now() - interval '3 minutes')
  then raise exception 'ai_busy'; end if;
  -- Shared totals are checked one request at a time.
  perform pg_advisory_xact_lock(hashtext('lingora_ai'));
  select * into cfg from private.ai_settings;
  if (select count(*) from public.ai_requests where created_at >= quota_day) >= cfg.shared_per_day then raise exception 'ai_shared_limit'; end if;
  if (select count(*) from public.ai_requests where created_at > now() - interval '1 minute') >= cfg.shared_per_minute then raise exception 'ai_busy'; end if;
  if lim.reserve_usd > 0 and (select coalesce(sum(cost_usd), 0) from public.ai_requests where created_at >= date_trunc('month', now())) + lim.reserve_usd
    > cfg.monthly_budget_usd then raise exception 'ai_budget'; end if;
  insert into public.ai_requests (user_id, kind, ref_id, cost_usd, day) values (p_user, p_kind, p_ref, lim.reserve_usd, today) returning id into rid;
  return rid;
end $$;

-- One free-conversation reply from Max. The conversation itself is not stored.
create function public.begin_talk() returns uuid language sql security definer set search_path = '' as $$
  select private.begin_ai(private.require_user(), 'talk', gen_random_uuid())
$$;

-- --------------------------------------------------------------- speaking
-- Counts reported by the learner's browser, which is where speech is recognised. They are shown
-- only to that learner, are not a score of pronunciation, and never earn XP.
create table public.speaking_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('read', 'repeat', 'question', 'picture', 'timed')),
  item text not null check (item ~ '^[a-z0-9-]{1,40}$'),
  words int not null check (words between 1 and 1000),
  matched int check (matched between 0 and target), -- of the words to say, how many were recognised
  target int check (target between 1 and 300),
  seconds int not null check (seconds between 1 and 300),
  created_at timestamptz not null default now(),
  check ((matched is null) = (target is null))
);
create index speaking_attempts_user on public.speaking_attempts (user_id, created_at desc);
alter table public.speaking_attempts enable row level security;
revoke all on public.speaking_attempts from public, anon, authenticated;

create function public.save_speaking(p_kind text, p_item text, p_words int, p_matched int, p_target int, p_seconds int) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  perform 1 from public.profiles where id = uid for update;
  if (select count(*) from public.speaking_attempts where user_id = uid and created_at > now() - interval '1 day') >= 200 then raise exception 'limit_reached'; end if;
  insert into public.speaking_attempts (user_id, kind, item, words, matched, target, seconds) values (uid, p_kind, p_item, p_words, p_matched, p_target, p_seconds);
  perform private.record_activity(uid, p_answered => 1, p_seconds => least(p_seconds, 180));
end $$;
create function public.get_speaking() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  return coalesce((select jsonb_agg(to_jsonb(x) - 'user_id' order by x.created_at desc) from
    (select * from public.speaking_attempts where user_id = uid order by created_at desc limit 12) x), '[]'::jsonb);
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['accept_ai(boolean)', 'withdraw_ai()', 'begin_talk()', 'save_speaking(text, text, int, int, int, int)', 'get_speaking()'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
