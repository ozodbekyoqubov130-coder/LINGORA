import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { AiError, type LanguageModel, type Usage } from './model.ts'

// US dollars per million tokens: input, output, cache read, cache write. Checked December 2026.
const PRICES: Record<string, [number, number, number, number]> = {
  'claude-opus-5-6': [4, 20, 0.2, 5],
  'claude-sonnet-5-6': [2, 10, 0.1, 2.5],
  'claude-haiku-5-5': [0.1, 0.5, 0.1, 0.125],
}
// Models for which the provider can hand a wrongly declined request to another model.
const HAS_FALLBACK = /^claude-(opus-5|sonnet-5-[56]|fable-5-[12])/

export function anthropicModel(apiKey: string, model: string): LanguageModel {
  const client = new Anthropic({ apiKey, timeout: 100_000, maxRetries: 1 })
  const common = {
    model,
    cache_control: { type: 'ephemeral' as const },
    ...(HAS_FALLBACK.test(model) && { betas: ['server-side-fallback-2026-07-01' as const], fallbacks: 'default' as const }),
  }
  const usage = (m: Anthropic.Beta.BetaMessage): Usage => {
    const u = m.usage, read = u.cache_read_input_tokens ?? 0, write = u.cache_creation_input_tokens ?? 0
    const p = PRICES[m.model]
    return { model: m.model, input: u.input_tokens + read + write, cached: read, output: u.output_tokens,
      cost: p ? (u.input_tokens * p[0] + u.output_tokens * p[1] + read * p[2] + write * p[3]) / 1e6 : null }
  }
  const check = (reason: string | null) => {
    if (reason === 'refusal') throw new AiError('refused', 'the model declined')
    if (reason !== 'end_turn') throw new AiError('failed', `stopped: ${reason}`)
  }
  const wrap = (e: unknown) => {
    if (e instanceof AiError) return e
    if (e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError) return new AiError('busy', `${e.status}`)
    if (e instanceof Anthropic.APIError) return new AiError('failed', `${e.status ?? 'connection'} ${e.message}`.slice(0, 300))
    return new AiError('failed', String(e).slice(0, 300))
  }

  return {
    provider: 'Anthropic',
    model,
    free: false,
    async *stream({ system, messages, signal, onUsage }) {
      try {
        // Chat needs a quick answer, so little thinking. max_tokens includes that thinking.
        const s = client.beta.messages.stream({ ...common, system, messages, max_tokens: 4000, output_config: { effort: 'low' } }, { signal })
        for await (const e of s) if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') yield e.delta.text
        const m = await s.finalMessage()
        onUsage(usage(m))
        check(m.stop_reason)
      } catch (e) { throw wrap(e) }
    },
    async object({ system, prompt, messages, schema, maxTokens, quick, signal, onUsage }) {
      const seen: Usage[] = []
      const ask = async () => {
        const m = await client.beta.messages.create({ ...common, system, messages: messages ?? [{ role: 'user', content: prompt }], max_tokens: maxTokens,
          output_config: { effort: quick ? 'low' : 'medium', format: betaZodOutputFormat(schema) } }, { signal })
        seen.push(usage(m))
        onUsage({ ...seen[seen.length - 1], input: sum(seen, 'input'), cached: sum(seen, 'cached'), output: sum(seen, 'output'),
          cost: seen.some((u) => u.cost === null) ? null : sum(seen, 'cost') })
        // The provider reports this when no draft matched the schema. Asking once more can work.
        if ((m.stop_reason as string) === 'schema_enforcement_failed') return null
        check(m.stop_reason)
        const text = m.content.findLast((b) => b.type === 'text')?.text ?? ''
        try { return schema.safeParse(JSON.parse(text)).data ?? null } catch { return null }
      }
      try {
        const data = (await ask()) ?? (await ask())
        if (data === null) throw new AiError('failed', 'the answer did not match the schema')
        return data
      } catch (e) { throw wrap(e) }
    },
  }
}
const sum = (list: Usage[], key: 'input' | 'cached' | 'output' | 'cost') => list.reduce((n, u) => n + (u[key] ?? 0), 0)
