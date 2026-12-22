// Simulated learners are noisier (slope 1.3) than the model assumes (1.7), so this is not circular.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import pg from 'pg'

const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1']

// One learner on their own connection, in a transaction that is rolled back.
async function estimate(db, theta) {
  const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0])[0]
  const id = randomUUID()
  await db.query('begin')
  try {
    await db.query('insert into auth.users (id, email) values ($1, $2)', [id, `${id}@example.test`])
    const items = Object.fromEntries((await db.query('select id, correct_index, difficulty::float b from public.placement_items')).rows.map((r) => [r.id, r]))
    await db.query(`select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claims', $2, true)`, [id, JSON.stringify({ sub: id, role: 'authenticated' })])
    await db.query('set local role authenticated')
    let v = await one('select public.start_placement()')
    while (!v.done) {
      const { b, correct_index } = items[v.item.id]
      const right = Math.random() < 0.25 + 0.75 / (1 + Math.exp(-1.3 * (theta - b)))
      v = await one('select public.answer_placement($1, $2, $3::smallint)', [v.assessment_id, v.item.id, right ? correct_index : null])
    }
    return await one('select estimated_level from public.assessments')
  } finally { await db.query('rollback') }
}

test('estimates land on or next to the true level', async (t) => {
  const queue = LEVELS.flatMap((_, i) => Array(15).fill(i)), off = []
  await Promise.all(Array.from({ length: 4 }, async () => {
    const db = new pg.Client({ connectionString: process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:54322/postgres' })
    await db.connect()
    for (let i; (i = queue.pop()) !== undefined;) off.push(Math.abs(LEVELS.indexOf(await estimate(db, -2.5 + i)) - i))
    await db.end()
  }))
  const share = (d) => off.filter((x) => x <= d).length / off.length
  t.diagnostic(`exact ${Math.round(100 * share(0))}%, within one level ${Math.round(100 * share(1))}% (n=${off.length})`)
  assert.equal(off.length, 90)
  assert.ok(share(1) > 0.85)
})
