'use server'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { MODES, opening, SCENARIO_KEYS } from '@/ai/scenarios'
import { requireLearner } from '@/lib/supabase'
import { rpc, type Result } from './result'

/** The learner states that they are 18 or older and agrees to the provider's use of what they write. */
export async function acceptAi(adult: boolean): Promise<Result<null>> {
  const r = await rpc<null>('accept_ai', { p_adult: adult === true })
  revalidatePath('/[locale]', 'layout')
  return r
}
export async function withdrawAi(): Promise<Result<null>> {
  const r = await rpc<null>('withdraw_ai')
  revalidatePath('/[locale]', 'layout')
  return r
}
export async function startConversation(scenario: string, mode: string): Promise<Result<string>> {
  const v = z.object({ scenario: z.enum(SCENARIO_KEYS), mode: z.enum(MODES) }).safeParse({ scenario, mode })
  if (!v.success) return { ok: false, error: 'invalid' }
  const { level } = await requireLearner()
  return rpc('start_conversation', { p_scenario: v.data.scenario, p_mode: v.data.mode, p_opening: opening(v.data.scenario, level) })
}
/** Row security limits this to the learner's own rows. */
export async function deleteWork(table: 'conversations' | 'writings', id: string): Promise<Result<null>> {
  if (!z.enum(['conversations', 'writings']).safeParse(table).success || !z.uuid().safeParse(id).success) return { ok: false, error: 'invalid' }
  const { error } = await (await requireLearner()).db.from(table).delete().eq('id', id)
  if (error) console.error(JSON.stringify({ at: 'ai', message: error.message }))
  revalidatePath('/[locale]', 'layout')
  return error ? { ok: false, error: 'generic' } : { ok: true, data: null }
}
