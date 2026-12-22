'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { SPEAKING } from '@/lib/types'
import { rpc, type Result } from './result'

const input = z.object({ kind: z.enum(SPEAKING), item: z.string().regex(/^[a-z0-9-]{1,40}$/), words: z.int().min(1).max(1000), matched: z.int().min(0).max(300).nullable(), target: z.int().min(1).max(300).nullable(), seconds: z.int().min(1).max(300) })
export async function saveSpeaking(attempt: z.infer<typeof input>): Promise<Result<null>> {
  const v = input.safeParse(attempt)
  if (!v.success) return { ok: false, error: 'invalid' }
  const d = v.data
  const r = await rpc<null>('save_speaking', { p_kind: d.kind, p_item: d.item, p_words: d.words, p_matched: d.matched, p_target: d.target, p_seconds: d.seconds })
  revalidatePath('/[locale]/speaking', 'page')
  return r
}
