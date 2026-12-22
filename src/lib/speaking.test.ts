import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compareSpeech, countWords, speakingItems } from './speaking.ts'
import { LEVELS, SPEAKING } from './types.ts'

test('recognised words are matched in order', () => {
  const r = compareSpeech('My brother works in a hospital.', 'my brother walks in hospital')
  assert.deepEqual(r.words.map((w) => w.ok), [true, true, false, true, false, true])
  assert.equal(r.matched, 4)
  assert.equal(compareSpeech('Is it?', 'it is').matched, 1)
  assert.equal(compareSpeech('Don’t go', "don't go").matched, 2)
  assert.equal(compareSpeech('Hello', '').matched, 0)
})
test('every level has items for every kind, with ids the database accepts', () => {
  for (const l of LEVELS) for (const k of SPEAKING) {
    const items = speakingItems(k, l)
    assert.ok(items.length >= 3)
    for (const x of items) { assert.match(x.id, /^[a-z0-9-]{1,40}$/); if (k === 'read' || k === 'repeat') assert.doesNotMatch(x.text, /\d/) }
  }
  assert.equal(countWords("It's a test, ok?"), 4)
})
