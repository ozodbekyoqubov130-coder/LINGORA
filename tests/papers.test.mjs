// Reading, listening and exam papers: what is shown when, marking, deadlines and rewards.
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { admin, as, db, fails, learners, one } from './helpers.mjs'

let ana, bek
beforeEach(async () => { ({ ana, bek } = learners); await as(ana) })
const start = (slug) => one('select public.start_paper($1)', [slug])
const paper = (slug) => one('select public.get_paper($1)', [slug])
const submit = (run, a = null) => one('select public.submit_paper($1, $2)', [run, a])
const result = (run) => one('select public.get_paper_result($1)', [run])
const xp = async () => (await one('select public.get_dashboard()')).total_xp
/** The right answer to the first n questions. */
async function key(slug, n = 99) {
  await admin()
  const { rows } = await db.query('select q.id, q.accepted from public.paper_questions q join public.papers p on p.id = q.paper_id where p.slug = $1 and q.number <= $2', [slug, n])
  await as(ana)
  return Object.fromEntries(rows.map((r) => [r.id, r.accepted.at(-1)]))
}
async function late(run, minutes) { await admin(); await db.query('update public.paper_runs set started_at = started_at - make_interval(mins => $2), deadline = deadline - make_interval(mins => $2) where id = $1', [run, minutes]); await as(ana) }

test('tables are closed, and a paper hides its text until it is started and its answers until it is handed in', async () => {
  for (const t of ['papers', 'paper_questions', 'paper_runs']) await fails(`select * from public.${t}`, [], /permission denied/)
  assert.equal((await one('select public.get_papers()')).length, 21)
  const before = await paper('exam-reading-1')
  assert.equal(before.parts, null); assert.equal(before.questions, null); assert.equal(before.count, 40)
  const run = await start('exam-reading-1')
  assert.equal(await start('exam-reading-1'), run) // one open sitting
  const open = await paper('exam-reading-1')
  assert.equal(open.questions.length, 40); assert.ok(open.run.seconds_left > 3590)
  assert.ok(!/accepted|evidence|"answer"/.test(JSON.stringify(open.questions)))
  assert.equal(await result(run), null)
  await as(null); await fails('select public.get_papers()', [], /permission denied/)
})

test('another learner can neither read, change nor hand in a run', async () => {
  const run = await start('read-corner-cafe'); await submit(run, {})
  const open = await start('read-corner-cafe')
  await as(bek)
  assert.equal(await result(run), null)
  await fails('select public.save_paper($1, $2)', [open, {}], /time_up/)
  await fails('select public.submit_paper($1, $2)', [open, {}], /run_not_found/)
})

test('practice: marked on the server, rewarded once, counted as activity and in the skills', async () => {
  const slug = 'read-corner-cafe', run = await start(slug)
  assert.equal((await paper(slug)).run.seconds_left, null)
  await submit(run, await key(slug, 3))
  let r = await result(run)
  assert.equal(r.correct, 3); assert.equal(r.total, 6); assert.equal(r.answered, 3); assert.equal(r.xp, 0)
  assert.equal(r.questions.at(-1).evidence, null); assert.ok(r.questions[0].answer)
  const second = await start(slug); await submit(second, await key(slug)); r = await result(second)
  assert.equal(r.correct, 6); assert.equal(r.xp, 20); assert.equal(await xp(), 20)
  // The whole test shares one clock, so the first reward is moved into the past.
  await admin(); await db.query(`update public.xp_events set created_at = created_at - interval '1 hour'`); await as(ana)
  const third = await start(slug); await submit(third, await key(slug)); assert.equal((await result(third)).xp, 0); assert.equal(await xp(), 20)
  const d = await one('select public.get_dashboard()')
  assert.deepEqual(d.skills.reading, { answered: 15, accuracy: 1 }); assert.equal(d.streak, 1)
  assert.equal((await one('select public.get_papers()')).find((p) => p.slug === slug).best, 6)
})

test('an exam paper counts only what arrived in time', async () => {
  const slug = 'exam-listening-1', run = await start(slug), all = await key(slug)
  await db.query('select public.save_paper($1, $2)', [run, await key(slug, 25)])
  await late(run, 45)
  await fails('select public.save_paper($1, $2)', [run, all], /time_up/)
  await submit(run, all)
  const r = await result(run)
  assert.equal(r.correct, 25); assert.equal(r.xp, 60)
  await submit(run, all); assert.equal((await result(run)).correct, 25) // handed in once
})

test('every exam paper accepts its own key', async () => {
  for (const { slug, kind } of (await one('select public.get_papers()')).filter((p) => p.exam && p.kind !== 'writing')) {
    const run = await start(slug); await submit(run, await key(slug))
    const r = await result(run); assert.deepEqual([r.correct, r.total], [40, 40], `${kind} ${slug}`)
  }
})

test('an exam paper handed in almost empty earns nothing', async () => {
  const run = await start('exam-reading-1'); await submit(run, await key('exam-reading-1', 5))
  assert.equal((await result(run)).xp, 0)
})

test('a writing paper is kept without a mark', async () => {
  const run = await start('exam-writing-1'); await submit(run, { 1: 'word '.repeat(150), 2: 'word '.repeat(250) })
  const r = await result(run)
  assert.equal(r.correct, null); assert.equal(r.total, null); assert.equal(r.answered, 2); assert.equal(r.xp, 60); assert.equal(r.answers[1].length, 750)
  assert.equal((await one('select public.get_dashboard()')).activity.answered, 5)
})

test('answers must be a small object, and unpublished papers are gone', async () => {
  const run = await start('read-lost-phone')
  await fails('select public.save_paper($1, $2)', [run, JSON.stringify([1])], /check constraint/)
  await admin(); await db.query(`update public.papers set published = false where slug = 'read-lost-phone'`); await as(ana)
  assert.equal(await paper('read-lost-phone'), null)
  await fails(`select public.start_paper('read-lost-phone')`, [], /paper_not_found/)
})
