// Integration tests for the database: privileges, row security and the learning engine.
// Needs a migrated and seeded local database (npx supabase start, or any Postgres with
// Supabase's roles). Every test runs in a transaction that is rolled back.
import { test, before, after, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import pg from 'pg'
import { randomUUID } from 'node:crypto'
import { levels } from '../content/lessons.mjs'

const db = new pg.Client({ connectionString: process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:54322/postgres' })
let ana, bek
before(() => db.connect())
after(() => db.end())

const admin = () => db.query('reset role')
async function as(user) {
  await admin()
  await db.query(`select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claims', $2, true)`,
    [user ?? '', user ? JSON.stringify({ sub: user, role: 'authenticated' }) : ''])
  await db.query(`set local role ${user ? 'authenticated' : 'anon'}`)
}
const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0])[0]
async function fails(sql, args, pattern) {
  await db.query('savepoint s')
  await assert.rejects(db.query(sql, args), pattern)
  await db.query('rollback to savepoint s')
}
async function newUser(level = 'A0') {
  await admin()
  const id = randomUUID()
  await db.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, '{"full_name":"Test"}')`, [id, `${id}@example.test`])
  await db.query('update public.profiles set self_level = $2 where id = $1', [id, level])
  return id
}
const lessonId = (slug) => one('select id from public.lessons where slug = $1', [slug])
const content = Object.fromEntries(levels.flatMap((l) => l.lessons).map((l) => [l.slug, l]))

// Plays a lesson as the current user, answering the first `wrong` exercises incorrectly.
async function play(slug, wrong = 0) {
  const { run_id } = await one('select public.start_lesson($1)', [await lessonId(slug)])
  const { rows } = await db.query('select id, position from public.exercises where lesson_id = $1 order by position', [await lessonId(slug)])
  for (const r of rows) {
    const e = content[slug].exercises[r.position - 1]
    await db.query('select public.submit_answer($1, $2, $3)', [run_id, r.id, r.position <= wrong ? 'zzz' : e.accepted[0]])
  }
  return { run_id, result: await one('select public.finish_lesson($1)', [run_id]) }
}

beforeEach(async () => { await db.query('begin'); ana = await newUser(); bek = await newUser() })
afterEach(() => db.query('rollback'))

test('answer keys are unreadable for every client role', async () => {
  for (const u of [null, ana]) {
    await as(u)
    for (const t of ['exercise_answers', 'placement_items', 'assessment_responses']) await fails(`select * from public.${t}`, [], /permission denied/)
  }
})

test('visitors without an account can read nothing and call nothing', async () => {
  await as(null)
  for (const t of ['profiles', 'lessons', 'xp_events']) await fails(`select * from public.${t}`, [], /permission denied/)
  for (const f of ['get_path()', 'get_dashboard()', 'start_placement()', 'claim_daily_challenge()']) await fails(`select public.${f}`, [], /permission denied/)
})

test('learners cannot write their own results or path level', async () => {
  await as(ana)
  await fails(`insert into public.xp_events (user_id, amount, reason, day) values ($1, 999, 'x', now())`, [ana], /permission denied/)
  await fails(`insert into public.daily_activity (user_id, day, xp) values ($1, now(), 999)`, [ana], /permission denied/)
  await fails(`update public.profiles set path_level = 'C2'`, [], /permission denied/)
  await fails(`update public.lesson_runs set passed = true`, [], /permission denied/)
  await fails(`select private.award_xp($1, 999, 'x')`, [ana], /permission denied/)
})

test('learners see and change only their own rows', async () => {
  await as(ana)
  const { run_id } = await play('hello-i-am')
  await as(bek)
  for (const t of ['lesson_runs', 'exercise_attempts', 'xp_events', 'daily_activity']) assert.equal(await one(`select count(*)::int from public.${t}`), 0, t)
  assert.equal(await one('select count(*)::int from public.profiles'), 1)
  const u = await db.query(`update public.profiles set full_name = 'hacked' where id = $1`, [ana])
  assert.equal(u.rowCount, 0)
  await fails('select public.finish_lesson($1)', [run_id], /run_not_found/)
})

test('profile input is validated', async () => {
  await as(ana)
  await fails(`update public.profiles set timezone = 'Mars/Base'`, [], /time zone/)
  await fails(`update public.profiles set goals = '{hacking}'`, [], /violates check/)
  await fails(`update public.profiles set daily_minutes = 0`, [], /violates check/)
})

test('every seeded lesson accepts its own key and awards first-pass XP once', async () => {
  for (const l of levels) {
    const u = await newUser(l.level)
    await as(u)
    for (const x of l.lessons) {
      const { result } = await play(x.slug)
      assert.deepEqual([result.correct, result.passed, result.xp], [5, true, 30], x.slug)
    }
  }
})

test('answers ignore case, spacing, apostrophe style and final punctuation', async () => {
  await as(ana)
  const { run_id } = await one('select public.start_lesson($1)', [await lessonId('hello-i-am')])
  const id = await one(`select id from public.exercises where lesson_id = $1 and position = 3`, [await lessonId('hello-i-am')])
  assert.equal((await one('select public.submit_answer($1, $2, $3)', [run_id, id, '  ’RE. '])).correct, true)
})

test('lessons unlock only after the previous one is passed', async () => {
  await as(ana)
  const second = await lessonId('this-is-a')
  await fails('select public.start_lesson($1)', [second], /lesson_locked/)
  const failed = await play('hello-i-am', 2)
  assert.deepEqual([failed.result.passed, failed.result.xp], [false, 0])
  await fails('select public.start_lesson($1)', [second], /lesson_locked/)
  await play('hello-i-am', 1)
  assert.ok((await one('select public.start_lesson($1)', [second])).run_id)
  await fails('select public.start_lesson($1)', [await lessonId('my-day')], /lesson_locked/)
})

test('finishing a level opens the next one without touching the CEFR estimate', async () => {
  await as(ana)
  await play('hello-i-am')
  const { result } = await play('this-is-a')
  assert.equal(result.opened_level, 'A1')
  assert.equal(await one('select path_level from public.profiles'), 'A1')
  assert.equal((await one('select public.get_dashboard()')).assessment, null)
})

test('repeating cannot farm XP, change an answer or skip exercises', async () => {
  await as(ana)
  const first = await play('hello-i-am')
  assert.equal((await one('select public.finish_lesson($1)', [first.run_id])).xp, 0)
  assert.equal((await play('hello-i-am')).result.xp, 5)
  assert.equal((await play('hello-i-am')).result.xp, 0)
  assert.equal((await one('select public.get_dashboard()')).total_xp, 35)
  const { run_id } = await one('select public.start_lesson($1)', [await lessonId('hello-i-am')])
  await fails('select public.finish_lesson($1)', [run_id], /lesson_incomplete/)
  const id = await one(`select id from public.exercises where lesson_id = $1 and position = 1`, [await lessonId('hello-i-am')])
  await one('select public.submit_answer($1, $2, $3)', [run_id, id, 'is'])
  assert.equal((await one('select public.submit_answer($1, $2, $3)', [run_id, id, 'am'])).correct, false)
  // Leaving and coming back resumes the same run.
  const again = await one('select public.start_lesson($1)', [await lessonId('hello-i-am')])
  assert.deepEqual([again.run_id, again.answered.length], [run_id, 1])
})

test('streak counts consecutive days, survives an empty today and breaks after a gap', async () => {
  const add = (ago) => db.query(`insert into public.daily_activity (user_id, day, answered) values ($1, (now() at time zone 'Asia/Tashkent')::date - $2::int, 5)`, [ana, ago])
  const streak = async () => { await as(ana); const s = (await one('select public.get_dashboard()')).streak; await admin(); return s }
  await admin()
  assert.equal(await streak(), 0)
  await add(1); await add(2); await add(4)
  assert.equal(await streak(), 2)
  await add(0)
  assert.equal(await streak(), 3)
  await db.query(`delete from public.daily_activity where day > (now() at time zone 'Asia/Tashkent')::date - 2`)
  assert.equal(await streak(), 0)
})

test('daily challenge pays once and only when complete', async () => {
  await as(ana)
  await fails('select public.claim_daily_challenge()', [], /challenge_incomplete/)
  await admin()
  await db.query(`insert into public.daily_activity (user_id, day, correct, lessons_passed) values ($1, (now() at time zone 'Asia/Tashkent')::date, 50, 5)`, [ana])
  await as(ana)
  assert.equal(await one('select public.claim_daily_challenge()'), 15)
  assert.equal(await one('select public.claim_daily_challenge()'), 0)
})

test('recurring mistakes surface as weak topics', async () => {
  await as(ana)
  await play('hello-i-am', 3)
  const d = await one('select public.get_dashboard()')
  assert.equal(d.weak_topics[0].topic, 'to_be')
  assert.equal(d.weak_topics[0].lesson_slug, 'hello-i-am')
})

// ---------------------------------------------------------------- placement
async function placement(user, decide) {
  await admin()
  const keys = Object.fromEntries((await db.query('select id, correct_index, difficulty::float b from public.placement_items')).rows.map((r) => [r.id, r]))
  await as(user)
  let v = await one('select public.start_placement()'), n = 0
  while (!v.done) {
    const k = keys[v.item.id]
    v = await one('select public.answer_placement($1, $2, $3::smallint)', [v.assessment_id, v.item.id, decide(k) ? k.correct_index : null])
    n++
  }
  return { n, ...(await db.query('select estimated_level level, confidence::float, skill_profile from public.assessments')).rows[0] }
}

test('placement: extremes, stored result, cooldown, path level', async () => {
  const low = await placement(ana, () => false)
  assert.equal(low.level, 'A0')
  await fails('select public.start_placement()', [], /placement_cooldown/)
  const high = await placement(bek, () => true)
  assert.equal(high.level, 'C1')
  assert.equal(await one('select path_level from public.profiles'), 'C1')
  assert.deepEqual(Object.keys(high.skill_profile).sort(), ['grammar', 'listening', 'reading', 'vocabulary'])
  assert.ok(high.n >= 12 && high.n <= 20)
})

test('placement never sends the key or the level, and resumes on the same question', async () => {
  await as(ana)
  const v = await one('select public.start_placement()')
  assert.deepEqual(Object.keys(v.item).sort(), ['audio_text', 'id', 'options', 'passage', 'prompt', 'skill'])
  assert.equal((await one('select public.start_placement()')).item.id, v.item.id)
  const next = await one('select public.answer_placement($1, $2, 0::smallint)', [v.assessment_id, v.item.id])
  const replay = await one('select public.answer_placement($1, $2, 1::smallint)', [v.assessment_id, v.item.id])
  assert.equal(replay.item.id, next.item.id)
  await as(bek)
  await fails('select public.answer_placement($1, $2, 0::smallint)', [v.assessment_id, next.item.id], /assessment_not_found/)
})

test('placement without audio leaves listening out entirely', async () => {
  await as(ana)
  let v = await one('select public.start_placement(false)')
  while (!v.done) {
    assert.notEqual(v.item.skill, 'listening')
    v = await one('select public.answer_placement($1, $2, 0::smallint)', [v.assessment_id, v.item.id])
  }
  assert.equal((await one('select skill_profile from public.assessments')).listening, undefined)
})

// Simulated learners are noisier (slope 1.3) than the model assumes (1.7), so this is not circular.
test('placement simulation: estimates land on or next to the true level', async (t) => {
  const order = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1']
  let exact = 0, near = 0, total = 0
  for (let i = 0; i < order.length; i++) for (let k = 0; k < 15; k++) {
    const theta = -2.5 + i
    const r = await placement(await newUser('A2'), ({ b }) => Math.random() < 0.25 + 0.75 / (1 + Math.exp(-1.3 * (theta - b))))
    const d = Math.abs(order.indexOf(r.level) - i)
    exact += d === 0; near += d <= 1; total++
  }
  t.diagnostic(`exact ${((100 * exact) / total).toFixed(0)}%, within one level ${((100 * near) / total).toFixed(0)}% (n=${total})`)
  assert.ok(near / total > 0.85)
})
