import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addMark, pieces } from './marks.ts'

test('highlights that touch become one, and other paragraphs are left alone', () => {
  let m = addMark([], { p: 0, from: 2, to: 5 })
  m = addMark(m, { p: 1, from: 0, to: 3 })
  m = addMark(m, { p: 0, from: 8, to: 9 })
  m = addMark(m, { p: 0, from: 4, to: 8 })
  assert.deepEqual(m, [{ p: 1, from: 0, to: 3 }, { p: 0, from: 2, to: 9 }])
})
test('a cut paragraph still reads the same', () => {
  const s = 'The wait was still twenty minutes.'
  const cut = pieces(s, [{ p: 0, from: 19, to: 33 }, { p: 0, from: 0, to: 3 }])
  assert.equal(cut.map((x) => x.text).join(''), s)
  assert.deepEqual(cut.filter((x) => x.mark).map((x) => x.text), ['The', 'twenty minutes'])
})
