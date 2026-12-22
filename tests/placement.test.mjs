// The adaptive placement test.
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { admin, as, db, fails, learners, one } from './helpers.mjs'

let ana, bek
beforeEach(() => ({ ana, bek } = learners))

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
