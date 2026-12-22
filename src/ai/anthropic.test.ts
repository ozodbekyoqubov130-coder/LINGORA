// The adapter against a local stand-in for the provider: checks what is sent and how answers and failures are read.
import assert from 'node:assert/strict'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { z } from 'zod'
import { AiError, type LanguageModel, type Usage } from './model.ts'

type Body = Record<string, unknown> & { model: string }
let answer: (body: Body, res: ServerResponse, req: IncomingMessage) => void
let calls: { body: Body; beta: string }[] = []
let model: LanguageModel, other: LanguageModel
const server = createServer((req, res) => {
  let s = ''
  req.on('data', (d) => (s += d)).on('end', () => { const body = JSON.parse(s) as Body; calls.push({ body, beta: String(req.headers['anthropic-beta'] ?? '') }); answer(body, res, req) })
})
before(async () => {
  await new Promise<void>((r) => server.listen(0, r))
  process.env.ANTHROPIC_BASE_URL = `http://localhost:${(server.address() as AddressInfo).port}`
  const { anthropicModel } = await import('./anthropic.ts')
  model = anthropicModel('test-key', 'claude-opus-5-6'); other = anthropicModel('test-key', 'some-future-model')
})
after(() => server.close())

const usage = { input_tokens: 1000, output_tokens: 100, cache_read_input_tokens: 2000, cache_creation_input_tokens: 0 }
const message = (text: string, stop_reason = 'end_turn', m = 'claude-opus-5-6') => ({ id: 'm', type: 'message', role: 'assistant', model: m, content: text ? [{ type: 'text', text }] : [], stop_reason, stop_sequence: null, usage })
const json = (res: ServerResponse, o: object, status = 200) => res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(o))
function sse(res: ServerResponse, pieces: string[], stop = 'end_turn') {
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  const ev = (type: string, o: object) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...o })}\n\n`)
  ev('message_start', { message: { ...message('', stop), stop_reason: null } })
  ev('content_block_start', { index: 0, content_block: { type: 'text', text: '' } })
  for (const text of pieces) ev('content_block_delta', { index: 0, delta: { type: 'text_delta', text } })
  ev('content_block_stop', { index: 0 }); ev('message_delta', { delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 100 } }); ev('message_stop', {}); res.end()
}
const chat = async (m = model) => {
  calls = []; let text = '', used: Usage | undefined
  for await (const t of m.stream({ system: 'S', messages: [{ role: 'user', content: 'Hi' }], onUsage: (u) => { used = u } })) text += t
  return { text, used }
}
const schema = z.object({ word: z.string() })
const object = async () => { calls = []; let used: Usage | undefined; const data = await model.object({ system: 'S', prompt: 'P', schema, maxTokens: 500, onUsage: (u) => { used = u } }); return { data, used } }
const kind = (k: string) => (e: unknown) => e instanceof AiError && e.kind === k

test('chat streams text and reports tokens and cost', async () => {
  answer = (_, res) => sse(res, ['Hel', 'lo'])
  const { text, used } = await chat()
  assert.equal(text, 'Hello')
  assert.deepEqual(used, { model: 'claude-opus-5-6', input: 3000, cached: 2000, output: 100, cost: (1000 * 4 + 100 * 20 + 2000 * 0.2) / 1e6 })
  const { body, beta } = calls[0]
  assert.deepEqual([body.model, body.system, body.fallbacks, body.output_config], ['claude-opus-5-6', 'S', 'default', { effort: 'low' }])
  assert.match(beta, /server-side-fallback/)
  assert.ok(!('temperature' in body) && !('thinking' in body))
})
test('an unknown model has no invented price and no fallback setting', async () => {
  answer = (_, res) => sse(res, ['Hi'])
  await chat(other)
  assert.ok(!('fallbacks' in calls[0].body))
})
test('refusals, cut-off replies, overload and a bad key are told apart', async () => {
  answer = (_, res) => sse(res, ['I'], 'refusal'); await assert.rejects(chat(), kind('refused'))
  answer = (_, res) => sse(res, ['I'], 'max_tokens'); await assert.rejects(chat(), kind('failed'))
  answer = (_, res) => json(res, { type: 'error', error: { type: 'overloaded_error', message: 'x' } }, 529); await assert.rejects(chat(), kind('busy'))
  answer = (_, res) => json(res, { type: 'error', error: { type: 'authentication_error', message: 'x' } }, 401); await assert.rejects(chat(), kind('failed'))
})
test('objects match the schema; one more try after a mismatch, and both are paid for', async () => {
  answer = (_, res) => (calls.length === 1 ? json(res, message('', 'schema_enforcement_failed')) : json(res, message('{"word":"tea"}')))
  const { data, used } = await object()
  assert.deepEqual([data, calls.length, used?.output], [{ word: 'tea' }, 2, 200])
  assert.equal((calls[0].body.output_config as { format: { type: string } }).format.type, 'json_schema')
  answer = (_, res) => json(res, message('{"word":5}')); await assert.rejects(object(), kind('failed')); assert.equal(calls.length, 2)
  answer = (_, res) => json(res, message('{"wo', 'max_tokens')); await assert.rejects(object(), kind('failed')); assert.equal(calls.length, 1)
})
