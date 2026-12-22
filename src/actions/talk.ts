'use server'
import { z } from 'zod'
import { tracked } from '@/ai/run'
import { askMax, type MaxAnswer } from '@/lib/max-model'
import { rpc, type ErrorKey } from './result'

const input = z.array(z.object({ who: z.enum(['max', 'you']), text: z.string().trim().min(1).max(1200) })).min(1).max(60)

export type SmartReply = MaxAnswer | { error: ErrorKey }

/** What Max heard and answers, for adults who agreed and within the daily limits. The last message is either the last turn or the
 *  recording in `form`. On an error the built-in script carries on. */
export async function smartReply(turns: unknown, form?: FormData): Promise<SmartReply> {
  const v = input.safeParse(turns)
  const audio = form?.get('audio')
  if (!v.success || (audio && (!(audio instanceof File) || audio.size > 2_000_000))) return { error: 'invalid' }
  if (!process.env.GEMINI_API_KEY) return { error: 'aiOff' }
  const begun = await rpc<string>('begin_talk')
  if (!begun.ok) return { error: begun.error }
  const sound = audio instanceof File ? await audio.arrayBuffer() : undefined
  const r = await tracked<MaxAnswer>(begun.data, 'talk', async (_, onUsage) => ({ ok: true, data: await askMax(v.data, sound, onUsage) }))
  return r.ok ? r.data : { error: r.error }
}
