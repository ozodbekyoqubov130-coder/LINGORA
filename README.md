# Lingora

Learn English. Live English. An English learning platform with explanations in Uzbek, Russian and English.

**Status: all six stages are built. Not yet ready for a public launch: see [Known gaps](docs/ARCHITECTURE.md#known-gaps).** What works, what does not, and why the system is built this way: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Set up

1. Create a project at supabase.com.
2. In its SQL Editor, run every file in `supabase/migrations/` in name order, then `supabase/seed.sql`. To update an existing project, run only the migrations you have not run yet, then the seed again. Learners' progress is kept.
3. In Authentication → URL Configuration, set the Site URL to your address and add `<address>/**` to the redirect URLs (`http://localhost:3000/**` for development).
4. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.
5. `npm install`, then `npm run dev`, and open http://localhost:3000.

**Free AI for adults (optional).** The tutor, writing feedback and Smart Max use Google Gemini's free quota. Create a key at aistudio.google.com in a project without billing and put it in `GEMINI_API_KEY`. Without a key these features stay hidden. Read [Adults only](docs/ARCHITECTURE.md#ai-layer) first.

**First administrator.** After signing up, run the SQL in [Staff](docs/ARCHITECTURE.md#staff). The admin panel then appears in Settings.

**Privacy policy and terms** are drafts in `content/legal.ts`. Complete the parts in square brackets, have a lawyer check them and set `NEXT_PUBLIC_CONTACT_EMAIL`.

Before launch, connect your own SMTP server in Supabase: its built-in email is limited to a few messages an hour. Google sign-in stays hidden until you enable the provider in Supabase and set `NEXT_PUBLIC_AUTH_GOOGLE=true`.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run lint`, `npm run typecheck` | Static checks |
| `npm test` | Study plan, Max’s conversation logic, speech comparison, AI prompts and checks, and the AI adapters against a local stand-in server |
| `npm run test:db` | Privileges, row security, lessons, word reviews, grammar, streaks, placement, AI limits, saved work, papers, missions, friends, staff roles, account deletion and general security rules. Set `DATABASE_URL` to a **development** database |
| `npm run ai:check` | Send invented samples to the real AI and save the replies in `ai-check-results.md`. Free; uses about 25 requests of the daily quota; needs only a Gemini key, not Supabase |
| `npm run content:build` | Regenerate `supabase/seed.sql` from `content/` |

## Where things are

```
content/              lessons, words, grammar, papers, placement questions, legal texts (edit here)
messages/             interface text: uz, en, ru
supabase/migrations/  schema, security policies, learning engine
src/actions/          server actions: the only way the browser reaches data
src/ai/               AI provider adapter, prompts, checks
src/app/api/ai/       endpoints for AI replies
src/app/[locale]/     pages: (auth), (app) with navigation, (focus) without
src/components/       design system and screens
src/lib/plan.ts       study plan calculation
```
