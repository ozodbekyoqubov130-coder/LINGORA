import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildPlan, weakestSkill, type PlanInput } from './plan.ts'
import { GOALS, STYLES } from './types.ts'

const base: PlanInput = { level: 'A2', targetLevel: 'B1', targetDate: null, dailyMinutes: 30, goals: ['general'], style: null, skillProfile: null, today: '2026-01-01' }

test('every combination fills the week exactly and never repeats a skill in a day', () => {
  for (const g of GOALS) for (const style of STYLES) for (const dailyMinutes of [10, 15, 30, 60]) {
    const p = buildPlan({ ...base, goals: [g], style, dailyMinutes, skillProfile: { listening: { answered: 5, delta: -0.4 } } })
    assert.equal(p.weekly.reduce((n, s) => n + s.minutes, 0), dailyMinutes * 6)
    for (const d of p.days) assert.equal(new Set(d).size, d.length)
  }
})
test('the weakest skill gets more time', () => {
  const minutes = (p: ReturnType<typeof buildPlan>) => p.weekly.find((s) => s.skill === 'reading')?.minutes ?? 0
  assert.ok(minutes(buildPlan({ ...base, skillProfile: { reading: { answered: 5, delta: -0.3 } } })) > minutes(buildPlan(base)))
  assert.equal(weakestSkill({ reading: { answered: 5, delta: -0.05 } }), null)
})
test('projection follows pace and target date', () => {
  const p = buildPlan({ ...base, targetDate: '2026-06-01' })
  assert.deepEqual(p.target?.hours, [170, 200])
  assert.equal(p.target?.onTrack, false)
  assert.ok(p.target!.neededPerDay! > 30)
  assert.equal(buildPlan({ ...base, targetDate: '2029-01-01' }).target?.onTrack, true)
})
test('no projection when the target is already reached', () => {
  assert.equal(buildPlan({ ...base, targetLevel: 'A2' }).target, null)
})
