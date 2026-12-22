# Lingora architecture

## Principles

1. **Completion is not fluency.** The *CEFR estimate* changes only through an assessment. The *path position* changes by passing lessons. They are stored and shown separately.
2. **No invented scores.** A skill without enough evidence says so. Writing and speaking show "not measured yet" until something measures them.
3. **The browser is never trusted.** Grading, XP, streaks, unlocking and placement run in Postgres functions that identify the learner from the session.

## System

```
Browser ── pages and server actions ──> Next.js ── learner's own session ──> Supabase (Auth, Postgres)
                                          └── Stage 3+: provider interfaces ──> LLM, speech, payments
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
| Assessment | `placement_items`, `assessments`, `assessment_responses` |

No client role can read `exercise_answers`, `vocab_items`, `placement_items` or `assessment_responses`, or write any results table. `profiles.path_level` is not client-writable.

Later migrations, added with the features that use them: `conversations`, `messages`, `learning_reports`, `ai_requests` (3); `texts`, `recordings`, `mock_tests` (4); `plans`, `subscriptions`, `payments`, `promo_codes`, `achievements`, `leagues`, `friendships`, `user_roles`, `audit_log` (5).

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

With `GEMINI_API_KEY` set, a learner who confirms being 18 or older and agrees can switch on "Smart Max". Google's API terms forbid using it in an app directed at, or likely to be used by, people under 18, so review this before a public launch. Friendly chat then uses a language model and shows a corrected version of what the learner said. Any failure or used-up quota falls back to the script without interrupting the conversation.

Max has five feelings (calm, happy, sad, angry, crazy), shown in his face and in the speed and pitch of the voice. His temper is a joke and never targets the learner; signs of distress always get a calm, plain answer. In friendly chat he tells learners off, in Uzbek, for speaking Uzbek. Those fixed lines are recorded once by Gemini's speech model and served from `/max/<clip>.wav`; if that fails, a Russian device voice reads them from a Russian spelling.

**Smart Max** hears the learner directly: the browser records until they fall silent and sends a 16 kHz WAV, so Uzbek is heard as Uzbek. The free models are often busy, so `src/lib/max-model.ts` starts the next one after a failure or 2.5 seconds and uses the first answer. After three failed turns in a row the browser's recognition and the script take over.

**Limitations:** without Smart Max, recognition listens for English only and spoken Uzbek comes out as unrelated English words. Replies usually take 1 to 4 seconds, sometimes 8. The script matches keywords and does not understand meaning. Recognition needs Chrome, Edge or Safari; elsewhere the learner types. The summary shows counts and a short list of common slips, never a band score or pronunciation score. Conversations are not stored and earn no XP.

### Placement test

Adaptive, 12 to 20 questions, three-parameter logistic model (slope 1.7, guessing 0.25). Each question is the closest unused one to the current ability estimate in the least-tested skill. The confidence shown is the model's probability of the reported level.

**Limitation:** difficulties come from each item's intended level, not from response data. In simulation, consistent learners are placed correctly 96–100% of the time and noisy ones about 64–80%, nearly always within one level. Real accuracy is unknown until items are calibrated on learners, which needs roughly 200 or more responses per item. The bank holds 40 items, so retakes repeat questions, and it cannot tell C2 from C1. Listening uses the device's speech voice, so its text reaches the browser and a determined user could read it.

## External services

| Service | Used for | Stage | Needed from you |
|---|---|---|---|
| Supabase | Database, accounts | 1 | Project URL, publishable key |
| SMTP provider | Confirmation and reset emails | 1, before launch | Credentials, entered in Supabase |
| Google OAuth | Social sign-in | 1, optional | Client ID and secret, entered in Supabase |
| LLM provider | Tutor, writing feedback, reports | 3 | API key and monthly budget |
| Speech-to-text | Voice conversation, transcripts | 3 | API key |
| Pronunciation assessment | Phoneme, stress and intonation scores | 3 | A provider that really returns these |
| Text-to-speech | Natural voices, listening audio | 3–4 | API key |
| Click, Payme | Payments | 5 | Merchant agreements, IDs, secrets |

## AI layer (Stage 3)

One server-only module per job (tutor, grammar, writing, vocabulary, speaking, recommendations, reports, content). Each has a versioned prompt, a Zod response schema and a level policy, and calls a small `LanguageModel` interface so providers can be swapped. A shared gateway checks the plan quota, rate limit and cache, validates output, retries once on a schema failure, and logs tokens, cost and latency to `ai_requests`. Pronunciation follows the same pattern, and a provider declares which measurements it supports. The interface shows only those.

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
| 3 (started) | Free conversation partner **done**. Remaining: AI tutor, writing correction, pronunciation scores | LLM and speech keys |
| 4 | Reading, listening, IELTS centre and mock tests | Original texts and licensed or generated audio |
| 5 | Missions, leagues, social, subscriptions, admin with roles, analytics | Click and Payme merchant accounts |
| 6 | Security, load, accessibility and device testing | Beta learners |

A complete A0–C2 course is hundreds of lessons. That is an editorial project alongside the engineering, and the largest cost in the plan.

## Known gaps

- Content is a starter set: four lessons per level (two for C2), 14 words per level, ten questions per grammar topic. A check therefore repeats most of the practice questions.
- All English content, and the Uzbek and Russian texts, need a teacher's review before launch.
- Words are spoken by the device's own voice. There are no recordings.
- Reviews are shown in the app only. There are no reminders by email or push.
- No self-service account deletion, privacy policy or terms yet. All are needed before public launch.
- Supabase Auth limits sign-in attempts. Learning functions have integrity limits but no request-rate limit.
