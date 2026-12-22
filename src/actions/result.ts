import { getSupabase } from '@/lib/supabase'

export type ErrorKey = 'invalid' | 'credentials' | 'unconfirmed' | 'rate' | 'weak' | 'same' | 'session' | 'generic' | 'locked' | 'cooldown'
export type Result<T> = { ok: true; data: T } | { ok: false; error: ErrorKey }

/** Calls a database function as the signed-in learner and maps failures to a message key. */
export async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<Result<T>> {
  try {
    const db = await getSupabase()
    if (!db || !(await db.auth.getUser()).data.user) return { ok: false, error: 'session' }
    const { data, error } = await db.rpc(name, args)
    if (!error) return { ok: true, data: data as T }
    if (error.message.includes('lesson_locked')) return { ok: false, error: 'locked' }
    if (error.message.includes('placement_cooldown')) return { ok: false, error: 'cooldown' }
    console.error(JSON.stringify({ at: 'rpc', name, code: error.code, message: error.message }))
  } catch (e) {
    console.error(JSON.stringify({ at: 'rpc', name, message: String(e) }))
  }
  return { ok: false, error: 'generic' }
}
