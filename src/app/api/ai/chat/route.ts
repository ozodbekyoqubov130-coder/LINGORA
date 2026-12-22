import { z } from 'zod'
import { rpc } from '@/actions/result'
import { languageModel } from '@/ai'
import { readBody, reply, tracked } from '@/ai/run'
import { tutorPrompt, tutorTurns, type ChatContext } from '@/ai/tutor'

export const maxDuration = 120
const input = z.object({ conversation: z.uuid(), text: z.string().trim().min(1).max(1000).nullable(), lang: z.enum(['en', 'uz', 'ru']) })

/** Streams the tutor's reply as JSON lines: {"t": "piece"}, then {"done": true} or {"error": "key"}. */
export async function POST(req: Request) {
  const v = input.safeParse(await readBody(req))
  if (!v.success) return reply({ ok: false, error: 'invalid' })
  if (!languageModel()) return reply({ ok: false, error: 'aiOff' })
  const begun = await rpc<ChatContext & { request: string }>('send_message', { p_conversation: v.data.conversation, p_body: v.data.text })
  if (!begun.ok) return reply(begun)
  const { request, ...context } = begun.data

  const encoder = new TextEncoder()
  const body = new ReadableStream({
    async start(out) {
      // The learner may close the page. The reply is still finished and saved for when they return.
      const send = (o: object) => { try { out.enqueue(encoder.encode(JSON.stringify(o) + '\n')) } catch {} }
      const r = await tracked(request, 'tutor', async (m, onUsage) => {
        let text = ''
        for await (const t of m.stream({ system: tutorPrompt(context, v.data.lang), messages: tutorTurns(context.messages), onUsage })) { text += t; send({ t }) }
        if (!text.trim()) return { ok: false, error: 'aiFailed' }
        return rpc('save_reply', { p_request: request, p_body: text.trim() })
      })
      send(r.ok ? { done: true } : { error: r.error })
      try { out.close() } catch {}
    },
  })
  return new Response(body, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } })
}
