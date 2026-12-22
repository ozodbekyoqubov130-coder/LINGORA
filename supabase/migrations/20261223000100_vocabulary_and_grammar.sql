-- Stage 2: vocabulary with spaced repetition, grammar lab, targeted practice.

-- -------------------------------------------------------------- vocabulary
create table public.vocab_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  headword text not null,
  kind text not null check (kind in ('noun','verb','adjective','adverb','phrasal_verb','idiom','phrase')),
  level public.cefr_level not null,
  topic text not null,
  definition text not null,
  translation jsonb not null,                       -- {"uz": …, "ru": …}
  example text not null check (example ~ '\[.+\]'),  -- the target word stands in [brackets]
  synonyms text[] not null default '{}',
  antonyms text[] not null default '{}',
  family text[] not null default '{}',
  collocations text[] not null default '{}',
  published boolean not null default true
);
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (user_id, name)
);
-- One card per learner and word: a shared vocabulary item or the learner's own word.
create table public.review_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_id uuid references public.vocab_items (id) on delete cascade,
  collection_id uuid references public.collections (id) on delete set null,
  custom_term text check (char_length(custom_term) between 1 and 80),
  custom_translation text check (char_length(custom_translation) between 1 and 160),
  custom_example text check (char_length(custom_example) <= 300),
  source text not null default 'chosen' check (source in ('chosen','mistake','own')),
  known boolean not null default false,             -- "I already know this": never scheduled
  stability numeric,                                -- days until recall falls to 90%; null before the first review
  difficulty numeric,                               -- 1 easy … 10 hard, learned per card
  reps int not null default 0,
  lapses int not null default 0,
  last_review_at timestamptz,
  due_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, item_id),
  check ((item_id is not null and custom_term is null) or (item_id is null and custom_term is not null and custom_translation is not null))
);
create index review_cards_due on public.review_cards (user_id, due_at) where not known;
create index review_cards_collection on public.review_cards (collection_id);
create table public.review_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  card_id uuid not null references public.review_cards (id) on delete cascade,
  mode text not null check (mode in ('choice','type')),
  grade smallint not null check (grade between 1 and 4),
  elapsed_days numeric not null,
  response_ms int not null,
  created_at timestamptz not null default now()
);
create index review_log_user on public.review_log (user_id, created_at desc);
create index review_log_card on public.review_log (card_id);

-- ----------------------------------------------------------------- grammar
create table public.grammar_topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,                        -- equals exercises.topic
  level public.cefr_level not null,
  category text not null,
  position int not null,
  title jsonb not null,
  intro jsonb not null,
  rules jsonb not null,                             -- [{en, uz, ru, example}]
  mistakes jsonb not null,                          -- [{wrong, right}]
  published boolean not null default true
);
-- Exercises now belong to a lesson or to a grammar topic.
alter table public.exercises alter column lesson_id drop not null;
alter table public.exercises add column grammar_topic_id uuid references public.grammar_topics (id) on delete cascade;
alter table public.exercises add column difficulty smallint not null default 1 check (difficulty between 1 and 3);
alter table public.exercises add column word_id uuid references public.vocab_items (id) on delete set null;
alter table public.exercises add constraint exercises_one_parent check (num_nonnulls(lesson_id, grammar_topic_id) = 1);
create unique index exercises_grammar_position on public.exercises (grammar_topic_id, position);
create index exercises_topic on public.exercises (topic);
create index exercises_word on public.exercises (word_id);

create table public.practice_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic_id uuid references public.grammar_topics (id) on delete cascade,  -- null: targeted at recurring mistakes
  is_check boolean not null default false,
  exercise_ids uuid[] not null,
  started_at timestamptz not null default now(),
  last_event_at timestamptz not null default now(),
  finished_at timestamptz,
  correct int,
  passed boolean
);
create index practice_sets_user on public.practice_sets (user_id, topic_id, finished_at);
create index practice_sets_topic on public.practice_sets (topic_id);
alter table public.exercise_attempts alter column run_id drop not null;
alter table public.exercise_attempts add column practice_id uuid references public.practice_sets (id) on delete cascade;
alter table public.exercise_attempts add constraint attempts_one_parent check (num_nonnulls(run_id, practice_id) = 1);
create unique index attempts_practice on public.exercise_attempts (practice_id, exercise_id);

create unique index xp_events_review on public.xp_events (user_id, ref_id, day) where reason = 'word_review';
create unique index xp_events_practice on public.xp_events (user_id, (coalesce(ref_id, '00000000-0000-0000-0000-000000000000'::uuid)), day) where reason = 'practice';
create unique index xp_events_check on public.xp_events (user_id, ref_id) where reason = 'grammar_check';

-- -------------------------------------------------------------- privileges
do $$ declare t text; begin
  foreach t in array array['vocab_items','collections','review_cards','review_log','grammar_topics','practice_sets'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from public, anon, authenticated', t);
  end loop;
end $$;
-- vocab_items has no direct client access: words reach the learner through functions only.
grant select, delete on public.collections to authenticated;
grant delete on public.review_cards to authenticated;
grant select (id, user_id), update (collection_id) on public.review_cards to authenticated;
grant select on public.grammar_topics to authenticated;
create policy own_collections_read on public.collections for select to authenticated using (user_id = (select auth.uid()));
create policy own_collections_delete on public.collections for delete to authenticated using (user_id = (select auth.uid()));
create policy own_cards_read on public.review_cards for select to authenticated using (user_id = (select auth.uid()));
create policy own_cards_file on public.review_cards for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and (collection_id is null or exists (select 1 from public.collections c where c.id = collection_id and c.user_id = (select auth.uid()))));
create policy own_cards_delete on public.review_cards for delete to authenticated using (user_id = (select auth.uid()));
create policy published_grammar on public.grammar_topics for select to authenticated using (published);
