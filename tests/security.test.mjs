// Rules that must hold for the whole database, whatever is added later, and account deletion.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { admin, as, db, fails, learners, one, play } from './helpers.mjs'

const list = async (sql) => (await db.query(sql)).rows.map((r) => Object.values(r)[0])

test('every table has row level security, and anonymous visitors reach nothing', async () => {
  await admin()
  assert.deepEqual(await list(`select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v', 'm') and not c.relrowsecurity`), [])
  assert.deepEqual(await list(`select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v', 'm') and has_any_column_privilege('anon', c.oid, 'select, insert, update')`), [])
  assert.deepEqual(await list(`select p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute')`), [])
})

test('learners cannot call internal functions, and every privileged function fixes its search path', async () => {
  await admin()
  assert.deepEqual(await list(`select p.proname from pg_proc p where p.pronamespace = 'private'::regnamespace and has_function_privilege('authenticated', p.oid, 'execute')`), [])
  assert.deepEqual(await list(`select p.proname from pg_proc p where p.pronamespace in ('public'::regnamespace, 'private'::regnamespace) and not coalesce(p.proconfig::text like '%search_path=%', false)`), [])
})

test('learners can write directly only to the few places meant for it', async () => {
  await admin()
  assert.deepEqual(await list(`select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and has_table_privilege('authenticated', c.oid, 'insert')`), [])
  const updates = await list(`select c.relname || '.' || a.attname from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and has_column_privilege('authenticated', c.oid, a.attnum, 'update') order by 1`)
  assert.ok(updates.every((u) => u.startsWith('profiles.') || u.startsWith('review_cards.')), updates.join())
  for (const hidden of ['profiles.path_level', 'profiles.ai_adult_at', 'profiles.ai_consent_at', 'review_cards.stability', 'review_cards.due_at', 'review_cards.user_id']) assert.ok(!updates.includes(hidden), hidden)
})

test('deleting an account needs the right email and leaves nothing personal behind', async () => {
  const { ana, bek } = learners
  await as(ana)
  await play((await list('select slug from public.get_path() order by ord limit 1'))[0])
  await db.query(`select public.save_social('Ana', true)`); await db.query('select public.get_social()'); await db.query('select public.get_missions()')
  await db.query(`select public.start_paper('read-corner-cafe')`)
  await admin(); await db.query(`insert into public.ai_requests (user_id, kind, ref_id, day, cost_usd) values ($1, 'talk', gen_random_uuid(), current_date, 0)`, [ana])
  await db.query(`insert into public.audit_log (actor, action, detail) values ($1::uuid, 'role', jsonb_build_object('role', 'editor', 'user', $1::uuid::text))`, [ana])
  await as(ana)
  await fails('select public.delete_account($1)', [`${bek}@example.test`], /wrong_email/); await fails('select public.delete_account(null)', [], /wrong_email/)
  await db.query('select public.delete_account($1)', [` ${ana.toUpperCase()}@example.test`])
  await admin()
  for (const t of await list(`select table_name from information_schema.columns where table_schema = 'public' and column_name in ('user_id', 'sender', 'receiver', 'reporter', 'target', 'actor') and data_type = 'uuid'`))
    assert.equal(await one(`select count(*)::int from public.${t} q where to_jsonb(q)::text like '%' || $1 || '%'`, [ana]), 0, t)
  assert.equal(await one('select count(*)::int from auth.users where id = $1', [ana]), 0); assert.equal(await one('select count(*)::int from public.profiles where id = $1', [bek]), 1)
  assert.equal(await one(`select count(*)::int from public.ai_requests where user_id is null and kind = 'talk' and created_at = now()`), 1)
})

test('the copy of one’s data covers every table with personal data, and only one’s own', async () => {
  const { ana, bek } = learners
  await as(ana); const d = await one('select public.get_my_data()')
  await admin()
  const tables = await list(`select distinct table_name from information_schema.columns where table_schema = 'public' and column_name = 'user_id'`)
  assert.deepEqual(tables.filter((t) => !(t in d)), [])
  assert.equal(d.profile.id, ana); assert.ok(!JSON.stringify(d).includes(bek))
})

test('a script cannot create rows without end', async () => {
  await as(learners.ana)
  await fails(`select public.save_speaking('read', 'x', 5, 5, 5, 5) from generate_series(1, 40)`, [], /too_fast/)
})
