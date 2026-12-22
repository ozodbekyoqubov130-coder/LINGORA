'use server'
import { z } from 'zod'
import { getLocale } from 'next-intl/server'
import { revalidatePath } from 'next/cache'
import { getSupabase } from '@/lib/supabase'
import { ACCENTS, GOALS, LEVELS, NATIVE, STYLES } from '@/lib/types'
import type { Result } from './result'

const today = () => new Date().toISOString().slice(0, 10)
const isTimezone = (tz: string) => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true } catch { return false } }
const study = {
  goals: z.array(z.enum(GOALS)).min(1).max(GOALS.length),
  daily_minutes: z.number().int().min(5).max(180),
  target_level: z.enum(LEVELS).nullable(),
  target_date: z.iso.date().refine((d) => d > today()).nullable(),
  native_language: z.enum(NATIVE),
  accent: z.enum(ACCENTS),
  practice_style: z.enum(STYLES),
}
const onboardingSchema = z.object({ ...study, self_level: z.enum(LEVELS), timezone: z.string().max(64).refine(isTimezone) })
const settingsSchema = z.object({ ...study, full_name: z.string().trim().min(1).max(80) })
export type OnboardingInput = z.input<typeof onboardingSchema>
export type SettingsInput = z.input<typeof settingsSchema>

async function update(values: object): Promise<Result<null>> {
  const db = await getSupabase()
  const user = db && (await db.auth.getUser()).data.user
  if (!user) return { ok: false, error: 'session' }
  const { error } = await db.from('profiles').update({ ...values, ui_locale: await getLocale() }).eq('id', user.id)
  if (error) {
    console.error(JSON.stringify({ at: 'profile', code: error.code, message: error.message }))
    return { ok: false, error: 'generic' }
  }
  revalidatePath('/[locale]', 'layout')
  return { ok: true, data: null }
}

export async function completeOnboarding(input: OnboardingInput): Promise<Result<null>> {
  const p = onboardingSchema.safeParse(input)
  return p.success ? update({ ...p.data, onboarded_at: new Date().toISOString() }) : { ok: false, error: 'invalid' }
}
export async function saveSettings(input: SettingsInput): Promise<Result<null>> {
  const p = settingsSchema.safeParse(input)
  return p.success ? update(p.data) : { ok: false, error: 'invalid' }
}
