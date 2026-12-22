// Vocabulary reviews, grammar lab, targeted practice and progress.
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { grammar } from '../content/grammar.mjs'
import { vocabulary } from '../content/vocabulary.mjs'
import { admin, as, db, fails, learners, lessonId, newUser, one, play, shiftToday } from './helpers.mjs'

let ana, bek
beforeEach(() => ({ ana, bek } = learners))

// -------------------------------------------------------------- vocabulary
const word = Object.fromEntries(vocabulary.map((v) => [v.slug, v]))
const wordId = (slug) => one('select id from public.vocab_items where slug = $1', [slug])
const review = (card, answer, ms = 7000) => one('select public.answer_review($1, $2, $3)', [card, answer, ms])
const queue = () => one('select public.get_review_queue()')
async function addWord(user, slug) {
  await admin(); const id = await wordId(slug)
  await as(user); await db.query('select public.add_word($1)', [id])
  return { id, card: (await one('select public.get_vocabulary()')).words.find((w) => w.term === word[slug].headword).id }
}
// Moves a card's whole history into the past, as if the days had gone by.
async function wait(user, card, days) {
  await admin()
  await db.query(`update public.review_cards set due_at = due_at - make_interval(days => $2), last_review_at = last_review_at - make_interval(days => $2) where id = $1`, [card, days])
  await as(user)
}

test('vocabulary tables cannot be read or written directly, and cards stay private', async () => {
  const { card } = await addWord(ana, 'water')
  for (const t of ['vocab_items', 'review_log', 'practice_sets']) await fails(`select * from public.${t}`, [], /permission denied/)
  await fails('update public.review_cards set stability = 999', [], /permission denied/)
  await fails('insert into public.review_cards (user_id, item_id) values ($1, $1)', [ana], /permission denied/)
  await as(bek)
  await fails(`select public.answer_review($1, 'x', 1)`, [card], /card_not_found/)
  assert.equal((await db.query('delete from public.review_cards where id = $1', [card])).rowCount, 0)
  await as(null)
  for (const f of ['get_vocabulary()', 'get_review_queue()', 'start_practice()', 'get_progress()', 'get_grammar()']) await fails(`select public.${f}`, [], /permission denied/)
})

test('new words fit the level and stop at the daily limit', async () => {
  const u = await newUser('B1')
  await db.query('update public.profiles set daily_minutes = 10 where id = $1', [u])
  await as(u)
  const batch = await one('select public.get_new_words()')
  assert.equal(batch.length, 5)
  assert.ok(batch.every((w) => w.level === 'B1'))
  for (const w of batch) await db.query('select public.add_word($1)', [w.id])
  assert.deepEqual(await one('select public.get_new_words()'), [])
  await admin(); const extra = await wordId('water'); await as(u)
  await fails('select public.add_word($1)', [extra], /daily_word_limit/)
  await db.query('select public.add_word($1, true)', [extra]) // "I know it" is always allowed
  const v = await one('select public.get_vocabulary()')
  assert.deepEqual([v.due, v.new_left, v.words.length], [5, 0, 6])
})

test('reviews: hidden answer, growing intervals, typing once a word is established', async () => {
  const { id, card } = await addWord(ana, 'water')
  let [q] = await queue()
  assert.deepEqual([q.mode, q.options.length, new Set(q.options.map((o) => o.uz)).size], ['choice', 4, 4])
  assert.ok(!('correct' in q) && !('uz' in q))
  let r = await review(card, id)
  assert.deepEqual([r.correct, r.xp, r.next_days], [true, 2, 4])
  await fails('select public.answer_review($1, $2, 1)', [card, id], /not_due/)
  const gaps = [r.next_days]
  for (let i = 0; i < 3; i++) {
    await wait(ana, card, gaps.at(-1))
    ;[q] = await queue()
    assert.deepEqual([q.mode, q.cloze, q.hint], ['type', 'Can I have some ___, please?', 'w'])
    assert.ok(!JSON.stringify(q).includes('water'))
    r = await review(card, i % 2 ? 'WATER ' : 'water')
    assert.equal(r.correct, true)
    gaps.push(r.next_days)
  }
  assert.ok(gaps.every((g, i) => !i || g > gaps[i - 1] * 1.5), gaps.join())
  // Forgetting shortens the interval and brings the word back in the same session.
  await wait(ana, card, gaps.at(-1))
  r = await review(card, '')
  assert.deepEqual([r.correct, r.xp, r.word.term], [false, 0, 'water'])
  assert.equal((await queue()).length, 1)
  assert.ok((await review(card, 'water')).next_days < gaps.at(-1) / 2)
})

test('slow recall earns a shorter interval, and speed alone earns no bonus', async () => {
  const days = []
  for (const ms of [2000, 10000, 30000]) {
    const u = await newUser()
    const { id, card } = await addWord(u, 'water')
    await wait(u, card, (await review(card, id)).next_days)
    days.push((await review(card, 'water', ms)).next_days)
  }
  assert.ok(days[0] === days[1] && days[1] > days[2], days.join())
})

test('intervals adapt to measured recall once there is enough data', async () => {
  const { card } = await addWord(ana, 'water')
  const log = async (good, bad) => {
    await admin(); await db.query('delete from public.review_log')
    await db.query(`insert into public.review_log (user_id, card_id, mode, grade, elapsed_days, response_ms) select $1, $2, 'type', case when n <= $3 then 3 else 1 end, 5, 5000 from generate_series(1, $4::int) n`, [ana, card, good, good + bad])
    return Number(await one('select private.retention_factor($1)', [ana]))
  }
  assert.equal(await log(10, 9), 1)
  assert.ok((await log(15, 15)) < 0.7)
  assert.ok((await log(40, 0)) > 1.4)
})

test('review XP cannot be farmed by adding and deleting words', async () => {
  await as(ana)
  const col = await one(`select public.create_collection('Mine')`)
  let xp = 0
  for (let i = 0; i < 55; i++) {
    await db.query(`select public.add_custom_word($1, 'kitob', 'книга')`, [col])
    const [q] = await queue()
    xp += (await review(q.card_id, 'kitob')).xp
    await db.query('delete from public.review_cards where id = $1', [q.card_id])
  }
  assert.equal(xp, 100)
})

test('own words: private collections, typed review, words outlive their collection', async () => {
  await as(ana)
  const col = await one(`select public.create_collection('  Work ')`)
  assert.equal(await one(`select public.create_collection('Work')`), col)
  await db.query(`select public.add_custom_word($1, 'spreadsheet', 'jadval', 'Open the spreadsheet.')`, [col])
  await fails(`select public.add_custom_word($1, '', 'x')`, [col], /violates check/)
  const [q] = await queue()
  assert.deepEqual([q.mode, q.uz, q.hint], ['type', 'jadval', 's'])
  assert.equal((await review(q.card_id, 'Spreadsheet')).correct, true)
  await as(bek)
  await fails(`select public.add_custom_word($1, 'a', 'b')`, [col], /collection_not_found/)
  assert.equal((await db.query('delete from public.collections where id = $1', [col])).rowCount, 0)
  const theirs = await one(`select public.create_collection('Theirs')`)
  await as(ana)
  await fails('update public.review_cards set collection_id = $1 where id = $2', [theirs, q.card_id], /row-level security/)
  assert.equal((await db.query('update public.review_cards set collection_id = null where id = $1', [q.card_id])).rowCount, 1)
  assert.equal((await db.query('update public.review_cards set collection_id = $1 where id = $2', [col, q.card_id])).rowCount, 1)
  await db.query('delete from public.collections where id = $1', [col])
  assert.deepEqual((await one('select public.get_vocabulary()')).words.map((w) => [w.term, w.collection_id]), [['spreadsheet', null]])
})

test('a word missed in a lesson joins the reviews once', async () => {
  await as(ana)
  for (let i = 0; i < 2; i++) { // "brother" is the last exercise of my-family
    await play('hello-i-am'); await play('this-is-a')
    const { run_id } = await one('select public.start_lesson($1)', [await lessonId('my-family')])
    const { rows } = await db.query('select id from public.exercises where lesson_id = $1 order by position', [await lessonId('my-family')])
    for (const e of rows) await db.query(`select public.submit_answer($1, $2, 'zzz')`, [run_id, e.id])
    await one('select public.finish_lesson($1)', [run_id])
  }
  const { words } = await one('select public.get_vocabulary()')
  assert.deepEqual(words.map((w) => [w.term, w.source]), [['brother', 'mistake']])
})

test('the word challenge is only set when it can be done', async () => {
  const kinds = async () => {
    const seen = []
    for (const offset of [0, 1, 2]) { await shiftToday(offset); seen.push((await one('select private.challenge($1)', [ana])).kind) }
    return seen
  }
  assert.ok((await kinds()).includes('review_words'))
  await db.query('insert into public.review_cards (user_id, item_id, known) select $1, id, true from public.vocab_items', [ana])
  assert.ok(!(await kinds()).includes('review_words'))
})

// ----------------------------------------------------------------- grammar
async function practise(topic, check, wrong = 0) {
  const role = await one('select auth.uid()')
  const p = await one('select public.start_practice($1, $2)', [topic, check])
  await admin()
  const { rows } = await db.query(`select e.id, coalesce(g.slug, l.slug) slug, e.position, e.topic, e.difficulty, k.accepted[1] a from public.exercises e
    left join public.grammar_topics g on g.id = e.grammar_topic_id left join public.lessons l on l.id = e.lesson_id join public.exercise_answers k on k.exercise_id = e.id
    where e.id = any ($1)`, [p.exercises.map((e) => e.id)])
  const by = Object.fromEntries(rows.map((r) => [r.id, r]))
  await as(role)
  const replies = []
  for (const [i, e] of p.exercises.entries()) replies.push(await one('select public.submit_practice($1, $2, $3)', [p.practice_id, e.id, i < wrong ? 'zzz' : by[e.id].a]))
  return { p, by, replies, result: await one('select public.finish_practice($1)', [p.practice_id]) }
}

test('every grammar topic: seeded key works, practice gives feedback, the check does not', async () => {
  await as(ana)
  assert.equal((await db.query('select * from public.get_grammar()')).rows.length, grammar.length)
  for (const g of grammar) {
    // The whole test runs at one instant; earlier answers are moved back so that the speed limit does not apply.
    await admin(); await db.query(`update public.exercise_attempts set created_at = created_at - interval '2 minutes'`); await db.query(`update public.practice_sets set started_at = started_at - interval '2 minutes'`); await as(ana)
    const a = await practise(g.slug, false)
    assert.deepEqual([a.p.exercises.length, a.result.passed, a.result.xp], [6, true, 10], g.slug)
    assert.ok(a.replies.every((r) => r.correct && r.feedback.uz))
    const b = await practise(g.slug, true)
    assert.deepEqual([b.p.exercises.length, b.result.passed, b.result.xp], [8, true, 40], g.slug)
    assert.ok(b.replies.every((r) => JSON.stringify(r) === '{"recorded":true}'))
    assert.equal(b.result.review.length, 8)
  }
  assert.ok((await db.query('select * from public.get_grammar()')).rows.every((r) => r.checked))
  await fails(`select public.start_practice('nope')`, [], /topic_not_found/)
})

test('the topic check needs 80%, pays once and hides results until the end', async () => {
  await as(ana)
  assert.equal((await practise('articles', true, 2)).result.passed, false)
  assert.equal((await practise('articles', true, 1)).result.xp, 40)
  assert.equal((await practise('articles', true)).result.xp, 0)
  assert.equal((await practise('articles', false)).result.xp, 10)
  assert.equal((await practise('articles', false)).result.xp, 0)
})

test('practice resumes, stays private and cannot be finished early or replayed', async () => {
  await as(ana)
  const p = await one(`select public.start_practice('to_be')`)
  const e = p.exercises[0].id
  const first = await one('select public.submit_practice($1, $2, $3)', [p.practice_id, e, 'zzz'])
  assert.equal(first.correct, false)
  assert.equal((await one('select public.submit_practice($1, $2, $3)', [p.practice_id, e, first.answer])).correct, false)
  const again = await one(`select public.start_practice('to_be')`)
  assert.deepEqual([again.practice_id, again.answered], [p.practice_id, [e]])
  await fails('select public.finish_practice($1)', [p.practice_id], /lesson_incomplete/)
  await as(bek)
  await fails('select public.submit_practice($1, $2, $3)', [p.practice_id, e, 'is'], /practice_not_found/)
})

test('practice gets harder with success and starts with what was missed', async () => {
  await as(ana)
  const level = (x) => x.p.exercises.reduce((n, e) => n + x.by[e.id].difficulty, 0)
  const start = await practise('present_simple', false, 2)
  const missed = start.p.exercises.slice(0, 2).map((e) => e.id)
  const second = await practise('present_simple', false)
  assert.ok(missed.every((m) => second.p.exercises.some((e) => e.id === m)))
  const u = await newUser(); await as(u)
  const easy = level(await practise('modals', false))
  assert.ok(level(await practise('modals', false)) > easy)
})

test('mistake practice draws only on recurring mistakes and clears them', async () => {
  await as(ana)
  await fails('select public.start_practice()', [], /nothing_to_practise/)
  await play('hello-i-am', 3)
  const { by } = await practise(null, false)
  assert.ok(Object.values(by).every((e) => e.topic === 'to_be'))
  assert.deepEqual((await one('select public.get_dashboard()')).weak_topics, [])
})

test('progress counts stored activity and leaves unmeasured recall empty', async () => {
  const { id, card } = await addWord(ana, 'water')
  await review(card, id)
  const p = await one('select public.get_progress()')
  assert.equal(p.days.at(-1).day, p.today)
  assert.ok(p.days.length > 77 && p.days.length <= 84)
  assert.deepEqual([p.totals.answered, p.words.learning, p.recall.reviews, p.recall.rate], [1, 1, 0, null])
})
