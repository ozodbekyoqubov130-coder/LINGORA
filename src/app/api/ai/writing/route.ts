import { z } from 'zod'
import { rpc, type Result } from '@/actions/result'
import { languageModel } from '@/ai'
import { readBody, reply, tracked } from '@/ai/run'
import { topicsOf } from '@/ai/tutor'
import { cleanFeedback, writingPrompt } from '@/ai/writing'
import { CATEGORIES } from '@/ai/writing-tasks'
import type { Writing } from '@/lib/types'

export const maxDuration = 220
const lang = z.enum(['en', 'uz', 'ru'])
const input = z.union([
  z.object({ id: z.uuid(), lang }),
  z.object({ category: z.enum(CATEGORIES), task: z.string().trim().min(1).max(1500), body: z.string().trim().min(1).max(5000), seconds: z.number().min(0), lang }),
])

/** Stores a text and checks it, or checks again a stored text whose feedback failed. Always answers with the text's id once it is stored. */
export async function POST(req: Request) {
  const v = input.safeParse(await readBody(req))
  if (!v.success) return reply({ ok: false, error: 'invalid' })
  if (!languageModel()) return reply({ ok: false, error: 'aiOff' })
  const d = v.data
  const begun = await ('id' in d ? rpc<Writing & { request: string }>('retry_writing', { p_writing: d.id })
    : rpc<Writing & { request: string }>('submit_writing', { p_category: d.category, p_task: d.task, p_body: d.body, p_seconds: Math.round(Math.min(d.seconds, 86_400)) }))
  if (!begun.ok) return reply(begun)
  const w = begun.data
  const r: Result<number> = await tracked(w.request, 'writing', async (m, onUsage) => {
    const feedback = cleanFeedback(await m.object({ ...writingPrompt(w, d.lang), maxTokens: 12_000, onUsage }), w)
    return rpc<number>('save_feedback', { p_request: w.request, p_feedback: feedback, p_topics: topicsOf(feedback.corrections) })
  })
  return reply({ ok: true, data: { id: w.id, xp: r.ok ? r.data : 0, error: r.ok ? null : r.error } })
}
