# Lingora architecture

## Principles

1. **Completion is not fluency.** The *CEFR estimate* changes only through an assessment. The *path position* changes by passing lessons. They are stored and shown separately.
2. **No invented scores.** A skill without enough evidence says so. Writing and speaking show "not measured yet" until something measures them.
3. **The browser is never trusted.** Grading, XP, streaks, unlocking and placement run in Postgres functions that identify the learner from the session.

## System

```
Browser ── pages and server actions ──> Next.js ── learner's own session ──> Supabase (Auth, Postgres)
                                          ├── LanguageModel interface ──> AI provider (tutor, reports, writing)
                                          └── later: speech, payments
```

- The browser never calls Supabase directly. Session cookies are `httpOnly` and the content security policy allows connections only to the app itself.
- The app holds no service-role key. Every query runs with the learner's permissions.
- Public pages are static. Signed-in pages render on the server.

## Data

| Area | Tables |
|---|---|
| Learners | `profiles` |
| Content | `courses` → `modules` → `units` → `lessons` → `exercises`; `exercise_answers` |
| Practice | `lesson_runs`, `practice_sets`, `exercise_attempts`, `xp_events`, `daily_activity` |
| Vocabulary | `vocab_items`, `review_cards`, `review_log`, `collections` |
| Grammar | `grammar_topics` (their questions are rows in `exercises`) |
| AI practice | `conversations` → `messages`; `writings`; `ai_mistakes`; `ai_requests` (usage log, no content) |
| Speaking | `speaking_attempts` (counts only, no words or sound) |
| Reading, listening, exams | `papers` → `paper_questions`; `paper_runs` |
| Motivation | `user_achievements`, `social_profiles` → `league_places`, `friendships`, `nickname_reports` |
| Staff | `user_roles`, `audit_log` |
| Assessment | `placement_items`, `assessments`, `assessment_responses` |

No client role can read `exercise_answers`, `vocab_items`, `placement_items` or `assessment_responses`, or write any results table. `profiles.path_level` is not client-writable.

Friends, leagues, roles and statistics are likewise reachable only through functions.

### Rules in the engine

| Rule | Value |
|---|---|
| Pass mark | 70% |
| XP, first pass | 20 + 2 per correct answer |
| XP, repeat pass | 5, once per lesson per day. Failing gives none |
| Active day (streak) | 5 answers, in the learner's time zone |
| Study time | Time between answers, at most 90 seconds each. Reading an explanation counts only up to that cap |
| Returning mistake | Wrong at least twice in 30 days and under 70% on the last five tries |

### Vocabulary reviews

Each word a learner studies is a card with a *stability* (days until the chance of recall falls to about 90%) and a *difficulty*. Both follow the published FSRS-4.5 formulas with their default weights, in `private.fsrs`.

- A right answer lengthens the interval. A right answer after long hesitation (over 12 seconds for a choice, 20 for typing) lengthens it less. A wrong one shortens it, and the word returns in the same session.
- New words are recognised among four meanings. From a stability of three days they are typed from memory.
- After 20 reviews spaced a day or more apart, intervals stretch or shrink (0.6 to 1.5 times) to fit the learner's own recall.
- New words are limited to 5, 10 or 15 a day, by study time, so reviews stay manageable. A listed word missed in a lesson joins the reviews automatically.
- XP: 2 per remembered word, at most 100 a day.

**Limitation:** the default weights come from other learners' flashcard data, not from Lingora's.

### Grammar lab

Practice is six questions: ones missed last time first, then unseen ones near the difficulty that recent accuracy suggests. The topic check is eight questions, hides results until the end and passes at 80%. XP: 10 per topic per day for practice, 40 once for the check. "Practise your mistakes" draws only on returning mistakes, and only on questions the learner has already met or that belong to the grammar lab.

### Talking with Max

`/talk` is spoken practice that costs nothing to run. The browser's Web Speech API listens and speaks; `src/lib/talk.ts` decides what Max says. Friendly chat follows ten subjects and reacts to keywords. IELTS practice runs the three parts with original questions. `src/components/max.tsx` draws Max as SVG, with mouth shapes that follow the letters of the sentence being spoken.

With an AI key, an adult who agrees can switch on "Smart Max": friendly chat then uses the same consent, daily limits and usage records as the tutor, and shows a corrected version of what the learner said. When the AI is unavailable, Max says why and goes on with his script.

Max has five feelings (calm, happy, sad, angry, crazy), shown in his face and in the speed and pitch of the voice. His temper is a joke and never targets the learner; signs of distress always get a calm, plain answer. In friendly chat he tells learners off, in Uzbek, for speaking Uzbek. Those fixed lines are recorded once by Gemini's speech model and served from `/max/<clip>.wav`; if that fails, a Russian device voice reads them from a Russian spelling.

**Smart Max** hears the learner directly: the browser records until they fall silent and sends a 16 kHz WAV, so Uzbek is heard as Uzbek. The free models are often busy, so `src/lib/max-model.ts` starts the next one after a failure or 2.5 seconds and uses the first answer. One reply counts once in our limits, although Google may count a request for each model it tried. After three failed turns in a row the browser's recognition and the script take over.

**Limitations:** without Smart Max, recognition listens for English only and spoken Uzbek comes out as unrelated English words. Replies usually take 1 to 4 seconds, sometimes 8. The script matches keywords and does not understand meaning. Recognition needs Chrome, Edge or Safari; elsewhere the learner types. The summary shows counts and a short list of common slips, never a band score or pronunciation score. Conversations are not stored and earn no XP.

### Speaking practice

`/speaking` has five exercises, all without AI: read aloud, listen and repeat, answer a question, describe a picture (original drawings) and talk for one minute. The browser turns speech into text. For set sentences Lingora marks which words were recognised, in order. For free speech it shows the number of words, the time and a few common slips.

This compares text. It cannot hear how a word was said, so nothing here is called a pronunciation score. The counts come from the learner's own browser, so they are private and earn no XP.

### Reading, listening and the IELTS centre

All of them are *papers*: parts (texts, scripts or writing tasks) with numbered questions. The content is in `content/papers`, written for Lingora. The seed build stops if a question's evidence is not word for word in its text.

- Before a paper is started, the database gives out only its outline. Answers and evidence come only after it is handed in.
- Six reading texts and six listening scripts, A1 to C1. No time limit. 60% right earns 20 XP the first time.
- Five full mock tests in the format of the Academic exam: listening (40 questions, 40 minutes), reading (3 texts, 40 questions, 60 minutes), writing (2 tasks, 60 minutes). Speaking is practised with Max.
- The database keeps the time. Answers are saved while the learner works, and after the deadline only saved answers count. 60 XP once, if at least half was answered or 200 words were written.
- Writing gets a checklist, and AI feedback only if an adult asks for it.

**Limitations:** results are raw marks, never a band, because the questions have not been calibrated on learners. The device's own voice reads the listening scripts, so accents and quality differ, and without an English voice listening is switched off. The script therefore reaches the browser, and "heard once" is kept by the browser: a determined learner can get round both.

### Missions, achievements, league and friends

- Two daily and three weekly missions, besides the daily challenge. Progress is computed from stored results, and each reward is paid once. Skipping one costs nothing.
- Sixteen achievements. Once earned they stay.
- The league and friends are optional and need a nickname. Accepted friends see the nickname, streak and XP of the week. League groups of up to 20 see the nickname and XP of the week. Nothing else is shared, and there is no messaging.
- In a group of five or more the first three move up a step, to at most five. Nobody moves down. The week follows Tashkent time.
- Friends are found only by a code. 20 tries a day, 50 friends. Nicknames with long numbers or links are refused, and any nickname can be reported.

### Staff

| Role | Can |
|---|---|
| Analyst | See statistics |
| Editor | Also hide or show lessons, topics and papers, and replace reported nicknames |
| Administrator | Also change AI limits and give roles |

The database checks the role in every function. Statistics are totals from the app's own tables: no tracking, no cookies, no list of learners. Changes go to an audit log. Nobody can change their own role, so one administrator always remains. Add the first one in the Supabase SQL editor, after that person has signed up:

```sql
insert into public.user_roles select id, 'admin' from auth.users where email = 'person@example.com';
```

Editing texts inside the panel is not built: content lives in `content/` and is checked when the seed is built.

### Accounts, privacy and safety

- **Deletion.** In Settings the learner repeats the email and, if the account has one, the password. `delete_account` removes the account, and every row about the learner goes with it at once. Only the count of AI requests stays, without a person, so that the shared limit cannot be reset by signing up again.
- **Copy of the data.** `/api/account` returns everything stored about the learner as one file. A test fails if a new table with personal data is missing from it.
- **Privacy policy and terms** live in `content/legal.ts` in three languages. They are drafts and say so on the page. Text in square brackets must be completed, and a lawyer must check them. `NEXT_PUBLIC_CONTACT_EMAIL` fills in the contact.
- **Limits.** The database refuses more than 120 answers or reviews a minute, and 10 to 200 of other kinds of rows. Supabase Auth limits sign-in attempts.
- **Rules for the whole database** are tested in `tests/security.test.mjs`: every table has row level security, anonymous visitors reach nothing, internal functions cannot be called, and every privileged function fixes its search path.
- **Headers.** Content security policy, no framing, HTTPS only, and only the microphone allowed.

### Speed

Browser components receive only the texts they need (`src/i18n/client.ts`, checked by a test). With 100,000 stored answers on a local database, the dashboard query took 11 ms and the staff statistics 126 ms.

### Placement test

Adaptive, 12 to 20 questions, three-parameter logistic model (slope 1.7, guessing 0.25). Each question is the closest unused one to the current ability estimate in the least-tested skill. The confidence shown is the model's probability of the reported level.

**Limitation:** difficulties come from each item's intended level, not from response data. In simulation, consistent learners are placed correctly 96–100% of the time and noisy ones about 64–80%, nearly always within one level. Real accuracy is unknown until items are calibrated on learners, which needs roughly 200 or more responses per item. The bank holds 40 items, so retakes repeat questions, and it cannot tell C2 from C1. Listening uses the device's speech voice, so its text reaches the browser and a determined user could read it.

## External services

| Service | Used for | Stage | Needed from you |
|---|---|---|---|
| Supabase | Database, accounts | 1 | Project URL, publishable key |
| SMTP provider | Confirmation and reset emails | 1, before launch | Credentials, entered in Supabase |
| Google OAuth | Social sign-in | 1, optional | Client ID and secret, entered in Supabase |
| Google Gemini API, free quota | Tutor, writing feedback, reports, Smart Max | 3, optional | A key from a Google project **without billing** |
| Browser speech (Web Speech API) | Listening to learners, reading English aloud | 3 | Nothing |

## AI layer

Code: `src/ai`. Database side: `20261224000100_tutor_and_writing.sql`.

| Part | Job |
|---|---|
| `model.ts` | The `LanguageModel` interface: stream a reply, or return one object that matches a schema |
| `gemini.ts` | Google Gemini, the default. Never repeats a request by itself, because each one uses quota |
| `anthropic.ts` | A paid alternative, not used. Only `AI_PROVIDER=anthropic` switches it on |
| `index.ts` | Chooses the provider |
| `policy.ts` | Level style, explanation language, honesty rules shared by every prompt |
| `tutor.ts`, `writing.ts` | Prompts, Zod schemas, and checks on what comes back |
| `run.ts` | Runs one counted request and records tokens, cost, time and outcome |

**One request:** the database checks age and consent, the learner's limit and the shared limit, and stores the learner's text. Only then is the provider called. The result is checked and saved. If the call fails, the text is kept and the learner can ask again.

**Free only.** The key should belong to a Google project without billing, so it cannot cost money. The free quota is small and shared by all learners. Google counts it from midnight Pacific time (around 13:00 in Tashkent).

| Limit | Value |
|---|---|
| Tutor messages | 12 per learner a day |
| Smart Max replies | 45 per learner a day |
| Reports, texts | 2 each per learner a day |
| All learners together | 300 requests a day, 10 a minute |

Google shows the real quota of a project in AI Studio. Match the shared limit to it in the admin panel, or in the Supabase SQL editor:

```sql
update private.ai_settings set shared_per_day = 200, shared_per_minute = 8;
update private.ai_limits set per_day = 5 where kind = 'tutor';
```

When the day is used up, learners see a message that says so, and everything without AI keeps working. If Google itself reports that the day is used up, the app stops asking until the quota renews. Before switching to a paid provider, set `reserve_usd` in `private.ai_limits` and `monthly_budget_usd`: the monthly budget is only checked for requests that reserve money.

**Adults only.** The versions of Google's API terms we could find require users to be 18 or older, forbid the API in services directed at or likely to be used by under-18s, and forbid the free quota for users in the EEA, UK and Switzerland. Lingora hides all AI behind a confirmation of age and place, and works without it. Lingora itself may well attract younger learners, so **read the current terms at ai.google.dev/terms before launch** and leave the key out if in doubt.

**Honesty rules**
- A correction is shown only if its quoted words really occur in what the learner wrote.
- AI feedback never changes a level or unlocks a lesson. XP is a fixed 15 a day for a conversation report (5 or more messages) and 15 for a checked text (20 or more words).
- Band estimates appear only for IELTS-style texts of 100 words or more, always labelled as an AI estimate. The overall band is calculated by the app from the four criteria.
- The tutor's written fluency note is about the messages only. Nothing here claims to measure speech.

**Mistake tracking:** a grammar topic that goes wrong in two or more conversations or texts within 30 days is listed for the learner and given to the tutor at the start of the next conversation.

**Privacy:** nothing is sent before the learner confirms being 18 or older and agrees. On the free quota Google may use the text to improve its products, and people may read it; the consent screen says so. Name and email are never sent. Logs hold no learner text. Learners can withdraw consent in Settings and delete conversations and texts here, but not Google's copy.

**Model:** `gemini-3.5-flash-lite` unless `GEMINI_MODEL` says otherwise.

## Design system

The motif is the *khatam*, the eight-pointed star of Samarkand tilework. A star lights when something is learned, so the pattern always shows real progress.

| Role | Use |
|---|---|
| Night navy | Ink, focus panels |
| Cobalt `brand` | Actions, current position |
| Violet | Challenges, keyboard focus |
| Turquoise `tile` | Things already learned |
| Gold | Streaks and XP only |
| Green, red | Right and wrong only, always with an icon or text |

Geologica for headings, Onest for text: both cover Latin, Cyrillic and Uzbek oʻ, gʻ. Controls are at least 44 px high and body text is 16 px. Tokens live in `src/app/globals.css` with light and dark values. Motion respects the reduced-motion setting.

## Roadmap

| Stage | Scope | Depends on |
|---|---|---|
| **1. Done** | Identity, landing page, accounts, onboarding, placement, plan, dashboard, path, lesson player with 12 starter lessons | |
| **2. Done** | Vocabulary with spaced repetition, grammar lab, targeted practice, progress page, 26 lessons, 98 words, 19 grammar topics | |
| **3. Done** | Max, the spoken partner; AI tutor, reports and writing lab on free AI for adults; speaking practice | |
| **4. Done** | Reading, listening, IELTS centre, one full mock test | |
| **5. Done** | Missions, achievements, league, friends, admin panel with roles, statistics | |
| **6. Done** | Account deletion, data copy, limits, security tests, speed, accessibility checks, draft privacy policy and terms | Before launch: lawyer, teacher review, real phones, beta learners |

A complete A0–C2 course is hundreds of lessons. That is an editorial project alongside the engineering, and the largest cost in the plan.

## Later

Not built, because it cannot be done well for free yet or was postponed:

- Pronunciation, stress and intonation scores. They need a speech service that really measures them.
- Recording and playing back the learner's voice.
- Natural recorded voices for listening. The device's voice is used.
- Weekly progress reports written by AI. The quota is too small.
- IELTS band estimates for reading and listening. The questions must first be tried by many learners.
- The General Training format.
- Editing lessons and texts in the admin panel.
- Reminders by email or push.
- Subscriptions and payments with Click and Payme.

## Known gaps

- Content is a starter set: four lessons per level (sixteen for B1 and B2, ten for A2 and C1, two for C2), 14 words per level, ten questions per grammar topic. A check therefore repeats most of the practice questions.
- All English content, and the Uzbek and Russian texts, need a teacher's review before launch.
- There are five mock tests. Doing one again repeats the same questions. Writing Task 1 is always a table: charts, maps and processes need pictures.
- Words are spoken by the device's own voice. There are no recordings.
- Reviews are shown in the app only. There are no reminders by email or push.
- AI features have been tested only against a stand-in server, never with a real Gemini key. The quality of replies, corrections and band estimates, above all the Uzbek and Russian explanations, is unknown until a teacher reviews real output.
- The AI model writes follow-up exercises itself. They are checked for form, not for correctness, and give no XP.
- The privacy policy and terms are drafts. The operator's name and address, age rules, liability and governing law are open.
- Accessibility was checked with automated tests at four screen sizes. Nobody has tried the app with a screen reader, and it has not been tried on real phones.
- Smart Max's recordings and Uzbek lines have been tested here only against a stand-in server.
- Requests that only read data have no rate limit of their own. The host's firewall must cover floods.
