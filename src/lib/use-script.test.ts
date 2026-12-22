import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pieces } from './use-script.ts'
import { listening } from '../../content/papers/listening.mjs'
import { examListening } from '../../content/papers/exam-listening.mjs'

test('every listening script is cut into sentences without losing a word', () => {
  for (const p of [...listening, examListening]) for (const part of p.parts) {
    const flat = (s: string) => s.replace(/\s+/g, '')
    const list = pieces(part.lines)
    assert.equal(flat(list.map((x) => x.text).join('')), flat(part.lines.map((l: { text: string }) => l.text).join('')), p.slug)
    assert.ok(list.every((x) => x.text.length < 400))
  }
})
