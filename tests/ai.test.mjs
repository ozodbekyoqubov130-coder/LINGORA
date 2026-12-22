// Tutor conversations, writing feedback, quotas and the monthly budget. No AI provider is called here.
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { admin, as, db, fails, learners, one } from './helpers.mjs'

let ana, bek
beforeEach(async () => {
  ({ ana, bek } = learners)
  await admin()
  await db.query('update public.profiles set ai_consent_at = now(), ai_adult_at = now() where id = any($1)', [[ana, bek]])
  await db.query('update private.ai_settings set monthly_budget_usd = 1000, shared_per_day = 1000, shared_per_minute = 1000')
  await db.query(`update private.ai_limits set per_day = case kind when 'tutor' then 40 when 'talk' then 12 else 5 end, reserve_usd = 0.12`)
  await as(ana)
})
const start = () => one(`select public.start_conversation('restaurant', 'immediate', 'Hello!')`)
const send = (c, body) => one('select public.send_message($1, $2)', [c, body])
const done = (r, status = 'ok', cost = 0.01) => db.query(`select public.finish_ai($1, $2, 'test', 100, 0, 50, $3, 900)`, [r, status, cost])
// Spreads requests out in time, so the per-minute limit does not interfere.
async function rest(user = ana) { await admin(); await db.query(`update public.ai_requests set created_at = created_at - interval '5 minutes' where user_id = $1`, [user]); await as(user) }
async function turn(c, body = 'I want a tea.') {
  const { request } = await send(c, body)
  await db.query('select public.save_reply($1, $2)', [request, 'Of course.'])
  await done(request)
  await rest()
}
const write = (body = 'My city is big and I like it very much. There is many parks and a river near my house, and we go there on Sundays.') =>
  one(`select public.submit_writing('paragraph', 'Describe your city.', $1, 120)`, [body])

test('nothing is sent to an AI provider before the learner agrees', async () => {
  await admin(); await db.query('update public.profiles set ai_consent_at = null where id = $1', [ana]); await as(ana)
  await fails(`select public.start_conversation('restaurant', 'after', 'Hi')`, [], /ai_consent/)
  await fails(`select public.submit_writing('paragraph', 'x', 'one two three four five six', 1)`, [], /ai_consent/)
  await fails('update public.profiles set ai_consent_at = now()', [], /permission denied/)
  await fails('update public.profiles set ai_adult_at = now()', [], /permission denied/)
  await fails('select public.accept_ai(false)', [], /ai_consent/) // under 18
  await fails('select public.accept_ai(null)', [], /ai_consent/)
  await db.query('select public.accept_ai(true)')
  assert.ok(await start())
  await db.query('select public.withdraw_ai()')
  await fails('select public.begin_talk()', [], /ai_consent/)
  // Agreeing to an earlier provider, without confirming age, is not enough.
  await admin(); await db.query('update public.profiles set ai_consent_at = now() where id = $1', [ana]); await as(ana)
  await fails('select public.begin_talk()', [], /ai_consent/)
})

test('all learners share one free quota a day and a minute', async () => {
  await admin(); await db.query('update private.ai_settings set shared_per_day = 3, shared_per_minute = 2'); await as(ana)
  await done(await one('select public.begin_talk()'), 'failed', 0); await one('select public.begin_talk()')
  await as(bek); await fails('select public.begin_talk()', [], /ai_busy/)
  await rest(); await as(bek); assert.ok(await one('select public.begin_talk()'))
  await fails('select public.begin_talk()', [], /ai_shared_limit/)
  // Yesterday in California does not count.
  await admin(); await db.query(`update public.ai_requests set created_at = created_at - interval '1 day'`); await as(bek)
  assert.ok(await one('select public.begin_talk()'))
})

test('as shipped, AI is free and the limits per learner are low', async () => {
  await db.query('rollback'); await db.query('begin')
  const { rows } = await db.query('select kind, per_day, reserve_usd::float from private.ai_limits order by kind')
  assert.deepEqual(rows, [['report', 2], ['talk', 45], ['tutor', 12], ['writing', 2]].map(([kind, per_day]) => ({ kind, per_day, reserve_usd: 0 })))
})

test('speaking practice keeps private counts, never XP', async () => {
  const save = `select public.save_speaking('read', 'read-a-1', 6, 5, 9, 4)`
  await db.query(save)
  await fails(`select public.save_speaking('read', 'read-a-1', 6, 10, 9, 4)`, [], /check constraint/)
  await fails(`select public.save_speaking('read', 'x', 6, 5, null, 4)`, [], /check constraint/)
  const [a] = await one('select public.get_speaking()')
  assert.deepEqual([a.matched, a.target, a.words], [5, 9, 6])
  const day = (await one('select public.get_dashboard()')).activity
  assert.deepEqual([day.answered, day.xp], [1, 0])
  await fails('select * from public.speaking_attempts', [], /permission denied/)
  await as(bek); assert.deepEqual(await one('select public.get_speaking()'), [])
  await as(null); await fails(save, [], /permission denied/)
})

test('conversations and texts are private, and their tables are closed', async () => {
  const c = await start(); await turn(c)
  const w = await write()
  for (const t of ['ai_requests', 'messages', 'ai_mistakes']) await fails(`select * from public.${t}`, [], /permission denied/)
  for (const t of ['conversations', 'writings']) await fails(`select * from public.${t}`, [], /permission denied/)
  await fails('select * from private.ai_settings', [], /permission denied/)
  await as(bek)
  await fails(`select public.send_message($1, 'hi')`, [c], /conversation_not_found/)
  await fails('select public.save_feedback($1, $2, $3)', [w.request, '{}', []], /request_not_found/)
  await done(w.request, 'ok', 0)
  assert.equal(await one('select public.get_conversation($1)', [c]), null)
  assert.equal(await one('select public.get_writing($1)', [w.id]), null)
  assert.equal((await db.query('delete from public.conversations where id = $1', [c])).rowCount, 0)
  await admin(); assert.equal(await one('select status from public.ai_requests where id = $1', [w.request]), 'started')
  await as(ana); assert.equal((await db.query('delete from public.conversations where id = $1', [c])).rowCount, 1)
  await as(null)
  for (const f of ['get_tutor()', 'get_writings()', 'accept_ai(true)', 'withdraw_ai()', 'begin_talk()']) await fails(`select public.${f}`, [], /permission denied/)
})

test('turns alternate; a failed reply can be asked for again without repeating the message', async () => {
  const c = await start()
  await fails('select public.send_message($1, null)', [c], /not_your_turn/)
  const a = await send(c, '  I want a tea.  ')
  assert.deepEqual(a.messages.map((m) => [m.role, m.body]), [['tutor', 'Hello!'], ['learner', 'I want a tea.']])
  await fails(`select public.send_message($1, 'again')`, [c], /not_your_turn/)
  await fails('select public.send_message($1, null)', [c], /ai_busy/) // the first request is still running
  await done(a.request, 'failed', 0)
  const b = await send(c, null)
  assert.equal(b.messages.length, 2)
  await db.query(`select public.save_reply($1, 'Sure.')`, [b.request])
  await fails(`select public.save_reply($1, 'Twice.')`, [b.request], /not_your_turn/)
  await done(b.request)
  await fails(`select public.save_reply($1, 'Late.')`, [b.request], /request_not_found/)
})

test('the daily limit holds, and marking calls as failed does not give endless ones', async () => {
  await admin(); await db.query(`update private.ai_limits set per_day = 4 where kind = 'tutor'`); await as(ana)
  const c = await start()
  let calls = 0
  let next = 'Hello.'
  for (;;) {
    await db.query('savepoint t')
    try { const r = await send(c, next); calls++; next = null; await done(r.request, 'failed', 0); await rest() }
    catch (e) { assert.match(e.message, /ai_daily_limit/); await db.query('rollback to savepoint t'); break }
  }
  assert.equal(calls, 6)
  await as(bek); assert.equal((await one('select public.get_tutor()')).left, 4)
})

test('ten calls a minute at most', async () => {
  for (let i = 0; i < 10; i++) await send(await start(), 'Hi.')
  const c = await start()
  await fails(`select public.send_message($1, 'Hi.')`, [c], /ai_busy/)
})

test('the monthly budget stops everyone, and a reported cost can never exceed what was reserved', async () => {
  const c = await start(); const r = await send(c, 'Hi.')
  await done(r.request, 'failed', 999999)
  await admin(); assert.equal(Number(await one('select cost_usd from public.ai_requests where id = $1', [r.request])), 0.12)
  await db.query('update private.ai_settings set monthly_budget_usd = 0.2')
  await as(bek)
  const d = await start()
  await fails(`select public.send_message($1, 'Hi.')`, [d], /ai_budget/)
  await fails(`select public.submit_writing('paragraph', 'x', 'one two three four five six', 1)`, [], /ai_budget/)
  assert.deepEqual((await one('select public.get_writings()')).texts, [])
})

test('a report needs three messages, closes the conversation and pays XP once a day', async () => {
  const c = await start()
  await turn(c); await turn(c)
  await fails('select public.begin_report($1)', [c], /too_short/)
  for (let i = 0; i < 3; i++) await turn(c)
  const xp = async (id, topics) => { const { request } = await one('select public.begin_report($1)', [id]); const x = await one('select public.save_report($1, $2, $3)', [request, { summary: 'ok' }, topics]); await done(request); await rest(); return x }
  assert.equal(await xp(c, ['articles', 'not_a_topic']), 15)
  await fails(`select public.send_message($1, 'more')`, [c], /conversation_ended/)
  assert.deepEqual((await one('select public.get_conversation($1)', [c])).report, { summary: 'ok' })
  assert.deepEqual((await one('select public.get_tutor()')).recurring, []) // one conversation is not a pattern
  const e = await start(); for (let i = 0; i < 5; i++) await turn(e)
  assert.equal(await xp(e, ['articles']), 0)
  assert.deepEqual((await one('select public.get_tutor()')).recurring, [{ topic: 'articles', times: 2 }])
  const day = (await one('select public.get_dashboard()')).activity
  assert.deepEqual([day.answered, day.correct, day.xp], [10, 0, 15])
})

test('a new conversation knows the recurring grammar and the words being learned', async () => {
  await admin()
  await db.query(`insert into public.review_cards (user_id, item_id) select $1, id from public.vocab_items where slug = 'water'`, [ana])
  for (let i = 0; i < 2; i++) {
    await db.query(`with w as (insert into public.writings (user_id, category, task, body, words, level) values ($1, 'essay', 't', 'b', 1, 'A1') returning id)
      insert into public.ai_mistakes (user_id, writing_id, topic) select $1, id, 'articles' from w`, [ana])
  }
  await as(ana)
  const { focus, level } = await send(await start(), 'Hi.')
  assert.deepEqual([focus.topics, focus.words, level], [['articles'], ['water'], 'A0'])
})

test('writing: stored once, feedback saved once, a failed check can be repeated', async () => {
  await fails(`select public.submit_writing('paragraph', 'x', 'too short', 1)`, [], /too_short/)
  await fails(`select public.submit_writing('novel', 'x', 'one two three four five six', 1)`, [], /check constraint/)
  const w = await write()
  assert.equal(w.words, 26)
  await done(w.request, 'failed', 0)
  const again = await one('select public.retry_writing($1)', [w.id])
  assert.equal(again.body, w.body)
  assert.equal(await one('select public.save_feedback($1, $2, $3)', [again.request, { summary: 'Good' }, ['there_is']]), 15)
  await done(again.request)
  await fails('select public.retry_writing($1)', [w.id], /writing_not_found/)
  const home = await one('select public.get_writings()')
  assert.deepEqual([home.left, home.texts.length, home.texts[0].checked], [4, 1, true])
})
