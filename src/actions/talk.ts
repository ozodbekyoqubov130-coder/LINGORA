'use server'
import { z } from 'zod'
import { askMax, type SmartReply } from '@/lib/max-model'
import { getUserId } from '@/lib/supabase'

const input = z.array(z.object({ who: z.enum(['max', 'you']), text: z.string().trim().min(1).max(1200) })).min(1).max(60)

/** What Max heard and answers. The last message is either the last turn or the recording in `form`. */
export async function smartReply(turns: unknown, form?: FormData): Promise<SmartReply> {
  const v = input.safeParse(turns)
  const audio = form?.get('audio')
  if (audio && (!(audio instanceof File) || audio.size > 2_000_000)) return null
  if (!v.success || !(await getUserId())) return null
  return askMax(v.data, audio instanceof File ? await audio.arrayBuffer() : undefined)
}
