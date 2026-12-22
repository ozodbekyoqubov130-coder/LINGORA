import { z } from 'zod'
import { rpc } from '@/actions/result'
import { languageModel } from '@/ai'
import { readBody, reply, tracked } from '@/ai/run'
import { cleanReport, reportPrompt, reportSchema, topicsOf, type ChatContext } from '@/ai/tutor'

export const maxDuration = 220
const input = z.object({ conversation: z.uuid(), lang: z.enum(['en', 'uz', 'ru']) })

/** Ends a conversation and writes its learning report. */
export async function POST(req: Request) {
  const v = input.safeParse(await readBody(req))
  if (!v.success) return reply({ ok: false, error: 'invalid' })
  if (!languageModel()) return reply({ ok: false, error: 'aiOff' })
  const begun = await rpc<ChatContext & { request: string }>('begin_report', { p_conversation: v.data.conversation })
  if (!begun.ok) return reply(begun)
  const c = begun.data
  return reply(await tracked(c.request, 'report', async (m, onUsage) => {
    const report = cleanReport(await m.object({ ...reportPrompt(c, v.data.lang), schema: reportSchema, maxTokens: 8000, onUsage }), c.messages)
    return rpc<number>('save_report', { p_request: c.request, p_report: report, p_topics: topicsOf(report.mistakes) })
  }))
}
