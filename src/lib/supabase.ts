import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { cache } from 'react'
import { redirect } from '@/i18n/navigation'
import { getLocale } from 'next-intl/server'
import { cookieOptions, supabaseEnv } from './env'
import type { Profile } from './types'

/** Null when the deployment has no Supabase keys yet. */
export async function getSupabase() {
  const env = supabaseEnv()
  if (!env) return null
  const store = await cookies()
  return createServerClient(env.url, env.key, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // Throws while rendering a page; the proxy has already refreshed the cookie by then.
        try { for (const c of list) store.set(c.name, c.value, c.options) } catch {}
      },
    },
  })
}

export const getUserId = cache(async () => {
  const db = await getSupabase()
  return db ? ((await db.auth.getUser()).data.user?.id ?? null) : null
})

const PROFILE = 'id,full_name,native_language,accent,timezone,self_level,path_level,goals,daily_minutes,target_level,target_date,practice_style,onboarded_at,ai_consent_at'

/** Loads the signed-in learner or redirects to sign-in, or to onboarding if that is unfinished. */
export const requireLearner = cache(async (opts?: 'allow-new') => {
  const [db, id, locale] = await Promise.all([getSupabase(), getUserId(), getLocale()])
  if (!db || !id) return redirect({ href: '/login', locale })
  const { data, error } = await db.from('profiles').select(PROFILE).eq('id', id).single<Profile>()
  if (error) throw new Error(`profile: ${error.message}`)
  if (!data.onboarded_at && opts !== 'allow-new') return redirect({ href: '/onboarding', locale })
  return { db, profile: data, level: data.path_level ?? data.self_level ?? ('A0' as const) }
})

/** The language word translations are shown in, or null when we have none the learner reads. */
export const translationLang = (locale: string, native: Profile['native_language']) =>
  locale === 'uz' || locale === 'ru' ? locale : native === 'uz' || native === 'kaa' ? 'uz' : native && native !== 'other' ? 'ru' : null
