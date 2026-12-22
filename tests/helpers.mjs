// Shared set-up for the database tests. They need a migrated and seeded local database (npx supabase start, or any Postgres with
// Supabase's roles). Every test runs in a transaction that is rolled back.
import { before, after, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import pg from 'pg'
import { randomUUID } from 'node:crypto'
import { levels } from '../content/course.mjs'

export const db = new pg.Client({ connectionString: process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:54322/postgres' })

export const admin = () => db.query('reset role')
export async function as(user) {
  await admin()
  await db.query(`select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claims', $2, true)`,
    [user ?? '', user ? JSON.stringify({ sub: user, role: 'authenticated' }) : ''])
  await db.query(`set local role ${user ? 'authenticated' : 'anon'}`)
}
export const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0])[0]
export async function fails(sql, args, pattern) {
  await db.query('savepoint s')
  await assert.rejects(db.query(sql, args), pattern)
  await db.query('rollback to savepoint s')
}
export async function newUser(level = 'A0') {
  await admin()
  const id = randomUUID()
  await db.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, '{"full_name":"Test"}')`, [id, `${id}@example.test`])
  await db.query('update public.profiles set self_level = $2 where id = $1', [id, level])
  return id
}
export const lessonId = (slug) => one('select id from public.lessons where slug = $1', [slug])
export const content = Object.fromEntries(levels.flatMap((l) => l.lessons).map((l) => [l.slug, l]))

// Plays a lesson as the current user, answering the first `wrong` exercises incorrectly.
export async function play(slug, wrong = 0) {
  const { run_id } = await one('select public.start_lesson($1)', [await lessonId(slug)])
  const { rows } = await db.query('select id, position from public.exercises where lesson_id = $1 order by position', [await lessonId(slug)])
  for (const r of rows) {
    const e = content[slug].exercises[r.position - 1]
    await db.query('select public.submit_answer($1, $2, $3)', [run_id, r.id, r.position <= wrong ? 'zzz' : e.accepted[0]])
  }
  return { run_id, result: await one('select public.finish_lesson($1)', [run_id]) }
}

// Pretends today is `offset` days away, inside the test's transaction only.
export async function shiftToday(offset) {
  await admin()
  await db.query(`create or replace function private.local_day(p_user uuid) returns date language sql stable set search_path = '' as $f$
    select (now() at time zone p.timezone)::date + (${Number(offset)}) from public.profiles p where p.id = p_user $f$`)
}

/** Two fresh learners per test, inside a transaction that is rolled back. */
export const learners = {}
before(() => db.connect())
after(() => db.end())
beforeEach(async () => { await db.query('begin'); learners.ana = await newUser(); learners.bek = await newUser() })
afterEach(() => db.query('rollback'))
