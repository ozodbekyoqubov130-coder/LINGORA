// The adapter against a local stand-in for Google's API: what is sent, and how answers and failures are read.
import assert from 'node:assert/strict'
import { createServer, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, beforeEach, test } from 'node:test'
import { z } from 'zod'
import { geminiModel, nextPacificMidnight } from './gemini.ts'
import { AiError, type LanguageModel, type Usage } from './model.ts'
import { reportSchema } from './tutor.ts'

type Call = { url: string; key: string; body: { systemInstruction: unknown; contents: { role: string }[]; generationConfig: Record<string, unknown> } }
let calls: Call[] = [], answer: (res: ServerResponse) => void, model: LanguageModel
const server = createServer((req, res) => { let s = ''; req.on('data', (d) => (s += d)).on('end', () => { calls.push({ url: req.url!, key: String(req.headers['x-goog-api-key']), body: JSON.parse(s) }); answer(res) }) })
before(async () => { await new Promise<void>((r) => server.listen(0, r)); process.env.GEMINI_BASE_URL = `http://localhost:${(server.address() as AddressInfo).port}` })
beforeEach(() => { calls = []; model = geminiModel('test-key', 'gemini-test') })
after(() => server.close())

const usageMetadata = { promptTokenCount: 100, candidatesTokenCount: 20, thoughtsTokenCount: 5 }
const json = (res: ServerResponse, o: object, status = 200) => res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(o))
const whole = (text: string, finishReason = 'STOP') => (res: ServerResponse) => json(res, { candidates: [{ content: { parts: [{ text }] }, finishReason }], usageMetadata })
const sse = (chunks: object[]) => (res: ServerResponse) => {
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  // Cut in odd places, as a network does.
  const all = Buffer.from(chunks.map((c) => `data: ${JSON.stringify(c)}\r\n\r\n`).join(''))
  for (let i = 0; i < all.length; i += 37) res.write(all.subarray(i, i + 37))
  res.end()
}
const chat = async () => { let text = '', used: Usage | undefined; for await (const t of model.stream({ system: 'S', messages: [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Yo' }, { role: 'user', content: 'Ok' }], onUsage: (u) => { used = u } })) text += t; return { text, used } }
const schema = z.object({ word: z.string(), note: z.string().nullable() })
const object = () => model.object({ system: 'S', prompt: 'P', schema, maxTokens: 500, onUsage: () => {} })
const kind = (k: string) => (e: unknown) => e instanceof AiError && e.kind === k

test('chat streams text, hides thoughts and costs nothing', async () => {
  answer = sse([{ candidates: [{ content: { parts: [{ text: 'secret', thought: true }] } }] }, { candidates: [{ content: { parts: [{ text: 'Gʻalaba — ' }] } }] }, { candidates: [{ content: { parts: [{ text: 'lo' }] }, finishReason: 'STOP' }], usageMetadata }])
  const { text, used } = await chat()
  assert.equal(text, 'Gʻalaba — lo')
  assert.deepEqual(used, { model: 'gemini-test', input: 100, cached: 0, output: 25, cost: 0 })
  assert.equal(calls[0].url, '/v1beta/models/gemini-test:streamGenerateContent?alt=sse')
  assert.equal(calls[0].key, 'test-key')
  assert.deepEqual(calls[0].body.contents.map((c) => c.role), ['user', 'model', 'user'])
  assert.deepEqual(calls[0].body.systemInstruction, { parts: [{ text: 'S' }] })
})
test('structured answers are asked for with a schema and checked', async () => {
  answer = whole('{"word":"tea","note":null}')
  assert.deepEqual(await object(), { word: 'tea', note: null })
  const g = calls[0].body.generationConfig
  assert.equal(g.responseMimeType, 'application/json')
  assert.deepEqual((g.responseJsonSchema as { required: string[] }).required, ['word', 'note'])
  answer = whole('{"word":5}'); await assert.rejects(object(), kind('failed'))
  answer = whole('{"word":"te', 'MAX_TOKENS'); await assert.rejects(object(), kind('failed'))
})
test('the schemas use only what Google documents as supported', () => {
  const allowed = new Set(['$id', '$defs', '$ref', '$anchor', '$schema', 'type', 'format', 'title', 'description', 'enum', 'items', 'prefixItems', 'minItems', 'maxItems', 'minimum', 'maximum', 'anyOf', 'oneOf', 'properties', 'additionalProperties', 'required'])
  const walk = (o: unknown): void => { if (Array.isArray(o)) return o.forEach(walk); if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { assert.ok(allowed.has(k), k); if (k === 'properties') Object.values(v as object).forEach(walk); else if (k !== 'enum' && k !== 'required') walk(v) } }
  walk(z.toJSONSchema(reportSchema)); walk(z.toJSONSchema(schema))
})
test('refusals, overload, a bad key and a used-up day are told apart', async () => {
  answer = whole('', 'SAFETY'); await assert.rejects(object(), kind('refused'))
  answer = (r) => json(r, { promptFeedback: { blockReason: 'PROHIBITED_CONTENT' } }); await assert.rejects(object(), kind('refused'))
  answer = sse([{ candidates: [{ content: { parts: [{ text: 'I can' }] } }] }]); await assert.rejects(chat(), kind('failed')) // cut off without an end
  answer = (r) => json(r, { error: { message: 'x' } }, 503); await assert.rejects(object(), kind('busy'))
  answer = (r) => json(r, { error: { message: 'x', details: [{ violations: [{ quotaId: 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier' }] }] } }, 429); await assert.rejects(object(), kind('busy'))
  answer = (r) => json(r, { error: { message: 'API key not valid.' } }, 400); await assert.rejects(object(), (e) => kind('failed')(e) && !String(e).includes('test-key'))
  answer = (r) => json(r, { error: { message: 'x', details: [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' }] }] } }, 429)
  await assert.rejects(object(), kind('quota'))
  const n = calls.length
  answer = whole('{"word":"tea","note":null}'); await assert.rejects(object(), kind('quota'))
  assert.equal(calls.length, n, 'no more requests are sent until the quota renews')
})
test('the quota renews at midnight in California', () => {
  assert.equal(new Date(nextPacificMidnight(new Date('2026-12-22T10:00:00.500Z'))).toISOString().slice(0, 19), '2026-12-23T08:00:00')
  assert.equal(new Date(nextPacificMidnight(new Date('2026-07-01T06:59:00Z'))).toISOString().slice(0, 19), '2026-07-01T07:00:00')
})
