# Lingora

Learn English. Live English. An English learning platform with explanations in Uzbek, Russian and English.

**Status: Stage 2 of 6, Stage 3 started.** What works, what does not, and why the system is built this way: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Set up

1. Create a project at supabase.com.
2. In its SQL Editor, run every file in `supabase/migrations/` in name order, then `supabase/seed.sql`. To update an existing project, run only the migrations you have not run yet, then the seed again. Learners' progress is kept.
3. In Authentication → URL Configuration, set the Site URL to your address and add `<address>/**` to the redirect URLs (`http://localhost:3000/**` for development).
4. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.
5. `npm install`, then `npm run dev`, and open http://localhost:3000.

Before launch, connect your own SMTP server in Supabase: its built-in email is limited to a few messages an hour. Google sign-in stays hidden until you enable the provider in Supabase and set `NEXT_PUBLIC_AUTH_GOOGLE=true`.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run lint`, `npm run typecheck` | Static checks |
| `npm test` | Study plan and conversation logic |
| `npm run test:db` | Privileges, row security, lessons, word reviews, grammar, streaks, placement. Set `DATABASE_URL` to a **development** database |
| `npm run content:build` | Regenerate `supabase/seed.sql` from `content/` |

## Where things are

```
content/              lessons, words, grammar and placement questions (edit here)
messages/             interface text: uz, en, ru
supabase/migrations/  schema, security policies, learning engine
src/actions/          server actions: the only way the browser reaches data
src/app/[locale]/     pages: (auth), (app) with navigation, (focus) without
src/components/       design system and screens
src/lib/plan.ts       study plan calculation
```
