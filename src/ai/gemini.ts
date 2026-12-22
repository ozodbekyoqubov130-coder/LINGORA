import { z } from 'zod'
import { AiError, type LanguageModel, type Turn, type Usage } from './model.ts'

const BLOCKED = ['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII', 'RECITATION']
type Chunk = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[]
  promptFeedback?: { blockReason?: string }
  usageMetadata?: { promptTokenCount?: number; cachedContentTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number }
}

/** Google Gemini on its free quota, which every learner shares. Requests are never repeated automatically: each one uses up quota. */
export function geminiModel(apiKey: string, model: string): LanguageModel {
  const base = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com'
  let closedUntil = 0 // after a refusal for lack of quota, do not ask again before it can work

  async function call(method: string, system: string, messages: Turn[], generationConfig: object, signal?: AbortSignal) {
    if (Date.now() < closedUntil) throw new AiError('quota', 'waiting for the daily quota')
    const limit = AbortSignal.timeout(100_000)
    const res = await fetch(`${base}/v1beta/models/${model}:${method}`, {
      method: 'POST', cache: 'no-store', signal: signal ? AbortSignal.any([signal, limit]) : limit,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig,
      }),
    })
    if (res.ok) return res
    const body = await res.text()
    if (res.status === 429 && /PerDay/i.test(body)) {
      closedUntil = nextPacificMidnight()
      throw new AiError('quota', '429 daily quota used up')
    }
    if (res.status === 429 || res.status >= 500) throw new AiError('busy', String(res.status))
    let message = ''
    try { message = JSON.parse(body).error.message } catch {}
    throw new AiError('failed', `${res.status} ${message}`.slice(0, 300))
  }
  const textOf = (c: Chunk) => (c.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? '').join('')
  const usage = (c: Chunk): Usage => {
    const u = c.usageMetadata ?? {}
    return { model, input: u.promptTokenCount ?? 0, cached: u.cachedContentTokenCount ?? 0, output: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0), cost: 0 }
  }
  const check = (reason: string | undefined, blocked: string | undefined) => {
    if (blocked || BLOCKED.includes(reason ?? '')) throw new AiError('refused', blocked ?? reason!)
    if (reason !== 'STOP') throw new AiError('failed', `stopped: ${reason}`)
  }
  const wrap = (e: unknown) => (e instanceof AiError ? e : new AiError('failed', `connection ${String(e)}`.slice(0, 300)))

  return {
    provider: 'Google Gemini',
    model,
    free: true,
    async *stream({ system, messages, signal, onUsage }) {
      try {
        const res = await call('streamGenerateContent?alt=sse', system, messages, { maxOutputTokens: 4000, thinkingConfig: { thinkingLevel: 'LOW' } }, signal)
        const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader()
        let buffer = '', reason: string | undefined, blocked: string | undefined
        for (;;) {
          const { value, done } = await reader.read()
          buffer += value ?? ''
          const lines = buffer.split(/\r?\n/)
          buffer = done ? '' : lines.pop()!
          for (const line of lines) {
            if (!line.startsWith('data:')) continue
            const c = JSON.parse(line.slice(5)) as Chunk
            reason = c.candidates?.[0]?.finishReason ?? reason
            blocked = c.promptFeedback?.blockReason ?? blocked
            if (c.usageMetadata) onUsage(usage(c))
            const t = textOf(c)
            if (t) yield t
          }
          if (done) break
        }
        check(reason, blocked)
      } catch (e) { throw wrap(e) }
    },
    async object({ system, prompt, messages, schema, maxTokens, quick, signal, onUsage }) {
      try {
        const responseJsonSchema = z.toJSONSchema(schema)
        delete responseJsonSchema.$schema
        const res = await call('generateContent', system, messages ?? [{ role: 'user', content: prompt }],
          { maxOutputTokens: maxTokens, thinkingConfig: { thinkingLevel: quick ? 'LOW' : 'MEDIUM' }, responseMimeType: 'application/json', responseJsonSchema }, signal)
        const c = (await res.json()) as Chunk
        onUsage(usage(c))
        check(c.candidates?.[0]?.finishReason, c.promptFeedback?.blockReason)
        let data: unknown
        try { data = JSON.parse(textOf(c)) } catch {}
        const v = schema.safeParse(data)
        if (!v.success) throw new AiError('failed', 'the answer did not match the schema')
        return v.data
      } catch (e) { throw wrap(e) }
    },
  }
}

/** Google counts its daily quota from midnight Pacific time. */
export function nextPacificMidnight(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric' })
    .formatToParts(now).map((x) => [x.type, Number(x.value)]))
  return now.getTime() + (86_400 - p.hour * 3600 - p.minute * 60 - p.second) * 1000
}
