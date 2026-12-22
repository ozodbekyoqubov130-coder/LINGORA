# Lingora

Learn English. Live English. An English learning platform with explanations in Uzbek, Russian and English.

**Status: Stage 3 of 6, in progress.** The AI tutor and writing lab are built and need an AI key. Speaking is not started. What works, what does not, and why the system is built this way: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Set up

1. Create a project at supabase.com.
2. In its SQL Editor, run every file in `supabase/migrations/` in name order, then `supabase/seed.sql`. To update an existing project, run only the migrations you have not run yet, then the seed again. Learners' progress is kept.
3. In Authentication → URL Configuration, set the Site URL to your address and add `<address>/**` to the redirect URLs (`http://localhost:3000/**` for development).
4. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.
5. `npm install`, then `npm run dev`, and open http://localhost:3000.

**AI tutor and writing lab (optional).** Create a key at platform.claude.com, set a spending limit there, and put the key in `ANTHROPIC_API_KEY`. Without a key these features stay hidden. Limits per learner and the monthly budget are described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#ai-layer).

Before launch, connect your own SMTP server in Supabase: its built-in email is limited to a few messages an hour. Google sign-in stays hidden until you enable the provider in Supabase and set `NEXT_PUBLIC_AUTH_GOOGLE=true`.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run lint`, `npm run typecheck` | Static checks |
| `npm test` | Study plan, Max’s conversation logic, AI prompts and checks, and the AI adapter against a local stand-in server |
| `npm run test:db` | Privileges, row security, lessons, word reviews, grammar, streaks, placement, AI limits and saved work. Set `DATABASE_URL` to a **development** database |
| `npm run ai:check` | Send invented samples to the real AI and save the replies in `ai-check-results.md`. Costs real credit; needs only an Anthropic key, not Supabase |
| `npm run content:build` | Regenerate `supabase/seed.sql` from `content/` |

## Where things are

```
content/              lessons, words, grammar and placement questions (edit here)
messages/             interface text: uz, en, ru
supabase/migrations/  schema, security policies, learning engine
src/actions/          server actions: the only way the browser reaches data
src/ai/               AI provider adapter, prompts, checks
src/app/api/ai/       endpoints for AI replies
src/app/[locale]/     pages: (auth), (app) with navigation, (focus) without
src/components/       design system and screens
src/lib/plan.ts       study plan calculation
```
