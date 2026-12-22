// Privileges, row security, lessons, XP, streaks and the daily challenge.
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { levels } from '../content/course.mjs'
import { admin, as, db, fails, learners, lessonId, newUser, one, play, shiftToday } from './helpers.mjs'

let ana, bek
beforeEach(() => ({ ana, bek } = learners))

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
  const a0 = levels[0].lessons.map((l) => l.slug)
  for (const slug of a0.slice(0, -1)) assert.equal((await play(slug)).result.opened_level, null)
  assert.equal((await play(a0.at(-1))).result.opened_level, 'A1')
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

test('daily challenge pays once and only when complete, whatever its kind', async () => {
  const kinds = new Set()
  for (const offset of [-1, 0, 1]) {
    await shiftToday(offset)
    const u = await newUser()
    await as(u)
    await fails('select public.claim_daily_challenge()', [], /challenge_incomplete/)
    await admin()
    kinds.add((await one('select private.challenge($1)', [u])).kind)
    await db.query('insert into public.daily_activity (user_id, day, correct, lessons_passed) values ($1, private.local_day($1), 50, 5)', [u])
    await db.query('insert into public.review_cards (user_id, item_id) select $1, id from public.vocab_items limit 15', [u])
    await db.query(`insert into public.review_log (user_id, card_id, mode, grade, elapsed_days, response_ms, created_at)
      select $1, id, 'choice', 3, 0, 1, now() + make_interval(days => $2) from public.review_cards where user_id = $1`, [u, offset])
    await as(u)
    assert.equal(await one('select public.claim_daily_challenge()'), 15)
    assert.equal(await one('select public.claim_daily_challenge()'), 0)
  }
  assert.ok(kinds.size >= 2)
})

test('recurring mistakes surface as weak topics', async () => {
  await as(ana)
  await play('hello-i-am', 3)
  const d = await one('select public.get_dashboard()')
  assert.deepEqual(d.weak_topics, [{ topic: 'to_be', wrong: 3, answered: 3, grammar: true }])
})
