import { getSupabase } from '@/lib/supabase'

export type ErrorKey = 'invalid' | 'credentials' | 'unconfirmed' | 'rate' | 'weak' | 'same' | 'session' | 'generic' | 'locked' | 'cooldown' | 'wordLimit' | 'nothing' | 'limit'
  | 'aiConsent' | 'aiLimit' | 'aiBusy' | 'aiBudget' | 'aiShared' | 'aiOff' | 'aiRefused' | 'aiFailed' | 'tooShort' | 'ended' | 'full' | 'timeUp' | 'badNickname' | 'noPerson' | 'ownRole' | 'wrongEmail' | 'wrongPassword' | 'tooFast'
export type Result<T> = { ok: true; data: T } | { ok: false; error: ErrorKey }

// Refusals the learner can act on. Everything else is logged and shown as a generic error.
const KNOWN: Record<string, ErrorKey> = {
  lesson_locked: 'locked', placement_cooldown: 'cooldown', daily_word_limit: 'wordLimit', nothing_to_practise: 'nothing', limit_reached: 'limit',
  ai_consent: 'aiConsent', ai_daily_limit: 'aiLimit', ai_busy: 'aiBusy', ai_budget: 'aiBudget', ai_shared_limit: 'aiShared', too_short: 'tooShort',
  conversation_ended: 'ended', time_up: 'timeUp', bad_nickname: 'badNickname', person_not_found: 'noPerson', own_role: 'ownRole', wrong_email: 'wrongEmail', too_fast: 'tooFast', conversation_full: 'full',
}

/** Calls a database function as the signed-in learner and maps failures to a message key. */
export async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<Result<T>> {
  try {
    const db = await getSupabase()
    if (!db || !(await db.auth.getUser()).data.user) return { ok: false, error: 'session' }
    const { data, error } = await db.rpc(name, args)
    if (!error) return { ok: true, data: data as T }
    const known = KNOWN[error.message]
    if (known) return { ok: false, error: known }
    console.error(JSON.stringify({ at: 'rpc', name, code: error.code, message: error.message }))
  } catch (e) {
    console.error(JSON.stringify({ at: 'rpc', name, message: String(e) }))
  }
  return { ok: false, error: 'generic' }
}
