-- Account deletion, a copy of one's own data, and limits on how fast new rows can be made.

-- After a deletion the usage count stays without a person, so that deleting and signing up again does not reset the shared AI limit.
-- These rows never contained any text.
alter table public.ai_requests alter column user_id drop not null;
alter table public.ai_requests drop constraint ai_requests_user_id_fkey;
alter table public.ai_requests add constraint ai_requests_user_id_fkey foreign key (user_id) references public.profiles (id) on delete set null;

-- The learner must repeat their email. Everything that belongs to them goes with the account.
create function public.delete_account(p_email text) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.require_user();
begin
  if not exists (select 1 from auth.users where id = uid and lower(email) = lower(trim(p_email))) then raise exception 'wrong_email'; end if;
  update public.audit_log set detail = detail - 'user' where detail->>'user' = uid::text;
  delete from auth.users where id = uid;
end $$;

create function public.get_my_data() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.require_user(); r jsonb; t text; x jsonb;
begin
  r := jsonb_build_object('exported_at', now(), 'email', (select email from auth.users where id = uid), 'profile', (select to_jsonb(p) from public.profiles p where p.id = uid));
  foreach t in array array['lesson_runs', 'practice_sets', 'exercise_attempts', 'assessments', 'assessment_responses', 'daily_activity', 'xp_events', 'collections', 'review_cards', 'review_log',
    'speaking_attempts', 'conversations', 'writings', 'ai_mistakes', 'ai_requests', 'paper_runs', 'user_achievements', 'social_profiles', 'league_places', 'user_roles'] loop
    execute format('select coalesce(jsonb_agg(to_jsonb(q) - ''user_id''), ''[]''::jsonb) from public.%I q where q.user_id = $1', t) into x using uid;
    r := r || jsonb_build_object(t, x);
  end loop;
  return r || jsonb_build_object(
    'messages', coalesce((select jsonb_agg(to_jsonb(m) order by m.id) from public.messages m join public.conversations c on c.id = m.conversation_id where c.user_id = uid), '[]'::jsonb),
    -- Other people appear by nickname only.
    'friends', coalesce((select jsonb_agg(jsonb_build_object('nickname', p.nickname, 'accepted_at', f.accepted_at, 'created_at', f.created_at)) from public.friendships f
      join public.social_profiles p on p.user_id = case when f.sender = uid then f.receiver else f.sender end where uid in (f.sender, f.receiver)), '[]'::jsonb));
end $$;

-- Nobody studies this fast. The limits stop scripts from filling the database.
create function private.slow_down() returns trigger language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  execute format('select count(*) from (select 1 from public.%I where user_id = $1 and %I > now() - interval ''1 minute'' limit $2) q', tg_table_name, tg_argv[1]) into n using new.user_id, tg_argv[0]::int;
  if n >= tg_argv[0]::int then raise exception 'too_fast'; end if;
  return new;
end $$;
create trigger slow_down before insert on public.exercise_attempts for each row execute function private.slow_down('120', 'created_at');
create trigger slow_down before insert on public.review_log for each row execute function private.slow_down('120', 'created_at');
create trigger slow_down before insert on public.lesson_runs for each row execute function private.slow_down('30', 'started_at');
create trigger slow_down before insert on public.practice_sets for each row execute function private.slow_down('30', 'started_at');
create trigger slow_down before insert on public.paper_runs for each row execute function private.slow_down('30', 'started_at');
create trigger slow_down before insert on public.speaking_attempts for each row execute function private.slow_down('30', 'created_at');
create trigger slow_down before insert on public.assessments for each row execute function private.slow_down('10', 'started_at');
create trigger slow_down before insert on public.review_cards for each row execute function private.slow_down('200', 'created_at');
create trigger slow_down before insert on public.collections for each row execute function private.slow_down('30', 'created_at');

-- Foreign keys without an index make deletions and joins slow.
create index exercise_attempts_exercise on public.exercise_attempts (exercise_id);
create index exercise_attempts_created on public.exercise_attempts (created_at);
create index lesson_runs_lesson on public.lesson_runs (lesson_id);
create index review_cards_item on public.review_cards (item_id);
create index assessment_responses_item on public.assessment_responses (item_id);
create index assessments_current on public.assessments (current_item_id);
create index ai_mistakes_conversation on public.ai_mistakes (conversation_id);
create index ai_mistakes_writing on public.ai_mistakes (writing_id);
create index friendships_sender on public.friendships (sender);
create index daily_activity_day on public.daily_activity (day);

revoke execute on all functions in schema private from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['delete_account(text)', 'get_my_data()'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
