// Missions, achievements, league, friends, and staff rights.
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { admin, as, db, fails, learners, newUser, one, play } from './helpers.mjs'

let ana, bek
beforeEach(async () => { ({ ana, bek } = learners); await as(ana) })
const missions = () => one('select public.get_missions()')
const social = () => one('select public.get_social()')
const nick = (n, league = false) => db.query('select public.save_social($1, $2)', [n, league])
const add = (code) => one('select public.add_friend($1)', [code])
const xp = async (user, n, back = '0 days') => { await admin(); await db.query(`insert into public.xp_events (user_id, amount, reason, day, created_at) values ($1, $2, 'test', current_date, now() - $3::interval)`, [user, n, back]) }

test('every table is closed to learners', async () => {
  for (const t of ['user_achievements', 'social_profiles', 'league_places', 'friendships', 'nickname_reports', 'user_roles', 'audit_log']) await fails(`select * from public.${t}`, [], /permission denied/)
})

test('a mission pays only when done, and once', async () => {
  await fails(`select public.claim_mission('minutes')`, [], /mission_not_done/)
  await fails(`select public.claim_mission('nonsense')`, [], /mission_not_done/)
  await admin(); await db.query('insert into public.daily_activity (user_id, day, answered, active_seconds) values ($1, private.local_day($1), 9, 3600)', [ana]); await as(ana)
  assert.equal(await one(`select public.claim_mission('minutes')`), 10)
  assert.equal(await one(`select public.claim_mission('minutes')`), 0)
  const m = (await missions()).missions.find((x) => x.key === 'minutes')
  assert.equal(m.claimed, true); assert.equal(m.progress, m.goal)
})

test('achievements come from real results and stay', async () => {
  const { rows: [{ slug }] } = await db.query('select slug from public.get_path() order by ord limit 1')
  assert.deepEqual((await missions()).new, [])
  await play(slug)
  assert.deepEqual((await missions()).new, ['lesson_1'])
  const again = await missions(); assert.deepEqual(again.new, [])
  assert.ok(again.achievements.find((a) => a.key === 'lesson_1').earned_at)
  await admin(); await db.query('delete from public.lesson_runs where user_id = $1', [ana]); await as(ana)
  assert.ok((await missions()).achievements.find((a) => a.key === 'lesson_1').earned_at)
})

test('nicknames: letters of any alphabet, no phone numbers or links', async () => {
  for (const good of ['Aziza', 'Оʻткир 7', 'Анна-Мария', 'Gʻolib']) await nick(good)
  for (const bad of ['', 'ab', 'x'.repeat(21), '90 123 45 67', 'me@site.uz', '<b>hi</b>', 'a/b.com']) await fails('select public.save_social($1, false)', [bad], /bad_nickname/)
})

test('friends: only by code, only after both agree, and only three facts are shared', async () => {
  assert.equal(await social(), null)
  await fails(`select public.add_friend('ABC')`, [], /no_nickname/)
  await nick('Ana'); const mine = (await social()).code
  assert.equal(await add('NOPE1234'), 'not_found'); assert.equal(await add(mine), 'not_found')
  await as(bek); await nick('Bek'); assert.equal(await add(mine.toLowerCase()), 'sent'); assert.equal(await add(mine), 'already')
  let s = await social(); assert.equal(s.friends.length, 0); assert.deepEqual(Object.keys(s.sent[0]).sort(), ['id', 'nickname'])
  await db.query('select public.accept_friend($1)', [s.sent[0].id]); assert.equal((await social()).friends.length, 0) // the sender cannot accept
  await as(ana); s = await social(); await db.query('select public.accept_friend($1)', [s.received[0].id])
  s = await social(); assert.deepEqual(Object.keys(s.friends[0]).sort(), ['id', 'nickname', 'streak', 'xp'])
  assert.ok(!JSON.stringify(s).includes(bek))
  await as(await newUser()); await db.query('select public.remove_friend($1)', [s.friends[0].id]) // a stranger changes nothing
  await as(ana); assert.equal((await social()).friends.length, 1)
  await as(bek); await db.query('select public.leave_social()'); await as(ana); assert.equal((await social()).friends.length, 0)
})

test('guessing friend codes is limited', async () => {
  await nick('Ana')
  for (let i = 0; i < 20; i++) assert.equal(await add('WRONG' + i), 'not_found')
  assert.equal(await add('WRONG'), 'limit')
})

test('league: only volunteers, groups of 20, first three of five move up, nobody moves down', async () => {
  await admin(); await db.query('delete from public.league_places')
  const people = [ana, bek]; for (let i = 0; i < 19; i++) people.push(await newUser())
  for (const [i, p] of people.entries()) { await xp(p, 100 - i); await as(p); await nick(`Player ${i}`, true); await social() }
  await as(ana); let s = await social()
  assert.equal(s.league.rows.length, 20); assert.equal(s.league.tier, 1); assert.equal(s.league.rows[0].me, true)
  await as(people[20]); assert.equal((await social()).league.rows.length, 1)
  // A week later.
  await admin(); await db.query(`update public.league_places set week = week - 7`); await db.query(`update public.xp_events set created_at = created_at - interval '7 days'`)
  await as(people[2]); assert.equal((await social()).league.tier, 2)
  await as(people[3]); assert.equal((await social()).league.tier, 1)
  await as(people[20]); assert.equal((await social()).league.tier, 1) // first, but alone
  await as(bek); await nick('Bek', false); assert.equal((await social()).league, null)
})

test('staff functions refuse learners and the wrong role', async () => {
  const calls = [['admin_stats()', 'analyst'], ['admin_content()', 'editor'], [`admin_publish('paper', 'read-corner-cafe', false)`, 'editor'], ['admin_reports()', 'editor'], [`admin_nickname('X', true)`, 'editor'], ['admin_settings()', 'admin'], [`admin_ai_limits('{"tutor": 3}', 50, 5)`, 'admin'], [`admin_role('x@example.test', 'admin')`, 'admin']]
  for (const [c] of calls) await fails(`select public.${c}`, [], /not_allowed/)
  await admin(); await db.query(`insert into public.user_roles values ($1, 'analyst'), ($2, 'editor')`, [ana, bek])
  await as(ana); assert.ok((await one('select public.admin_stats()')).learners >= 2)
  for (const [c] of calls.slice(1)) await fails(`select public.${c}`, [], /not_allowed/)
  await as(bek); for (const [c, r] of calls) if (r === 'admin') await fails(`select public.${c}`, [], /not_allowed/); else await db.query(`select public.${c}`)
  assert.ok(!(await one('select public.get_papers()')).some((p) => p.slug === 'read-corner-cafe'))
})

test('an administrator changes limits and roles, not their own, and every change is logged', async () => {
  await admin(); await db.query(`insert into public.user_roles values ($1, 'admin')`, [ana]); await db.query('update auth.users set email_confirmed_at = now()'); await as(ana)
  await db.query(`select public.admin_ai_limits('{"tutor": 3}', 50, 5)`)
  await fails(`select public.admin_ai_limits('{"tutor": -3}', 50, 5)`, [], /invalid/); await fails(`select public.admin_ai_limits('{}', null, 5)`, [], /invalid/)
  await db.query(`select public.admin_role($1, 'editor')`, [`${bek}@example.test`])
  await fails(`select public.admin_role($1, null)`, [`${ana}@example.test`], /own_role/); await fails(`select public.admin_role('no@example.test', 'admin')`, [], /person_not_found/)
  const s = await one('select public.admin_settings()')
  assert.equal(s.limits.tutor, 3); assert.equal(s.shared.day, 50); assert.equal(s.staff.length, 2); assert.equal(s.log.length, 2)
})

test('a reported nickname can be replaced', async () => {
  await nick('Rude Name', true); await social(); await as(bek); await nick('Bek', true)
  const row = (await social()).league.rows.find((r) => r.nickname === 'Rude Name'); await db.query('select public.report_nickname($1)', [row.id]); await db.query('select public.report_nickname($1)', [row.id])
  await admin(); await db.query(`insert into public.user_roles values ($1, 'editor')`, [bek]); await as(bek)
  const [r] = await one('select public.admin_reports()'); assert.equal(r.reports, 1)
  await db.query('select public.admin_nickname($1, true)', [r.code]); assert.deepEqual(await one('select public.admin_reports()'), [])
  await as(ana); assert.match((await social()).nickname, /^Learner \d{4}$/)
})
