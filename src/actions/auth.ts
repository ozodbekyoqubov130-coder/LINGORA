'use server'
import { z } from 'zod'
import { getLocale } from 'next-intl/server'
import { redirect as go } from 'next/navigation'
import { redirect } from '@/i18n/navigation'
import { googleEnabled, siteUrl } from '@/lib/env'
import { getSupabase } from '@/lib/supabase'
import { rpc, type ErrorKey } from './result'

type FieldName = 'name' | 'email' | 'password'
export type AuthState = { error?: ErrorKey; fields?: FieldName[]; sentTo?: string; values?: { name?: string; email?: string } }

const email = z.string().trim().toLowerCase().pipe(z.email())
const password = z.string().min(8).max(72)
const name = z.string().trim().min(1).max(80)

function map(e: { code?: string; status?: number; message: string }): ErrorKey {
  if (e.code === 'invalid_credentials') return 'credentials'
  if (e.code === 'email_not_confirmed') return 'unconfirmed'
  if (e.code === 'weak_password') return 'weak'
  if (e.code === 'same_password') return 'same'
  if (e.status === 429) return 'rate'
  console.error(JSON.stringify({ at: 'auth', code: e.code, status: e.status, message: e.message }))
  return 'generic'
}
const bad = (error: z.ZodError, form: FormData): AuthState => ({
  error: 'invalid', fields: error.issues.map((i) => i.path[0] as FieldName), values: values(form),
})
const values = (form: FormData) => ({ name: String(form.get('name') ?? ''), email: String(form.get('email') ?? '') })
const callback = (locale: string, next: string) => `${siteUrl}/auth/callback?next=/${locale}${next}`

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const p = z.object({ name, email, password }).safeParse(Object.fromEntries(form))
  if (!p.success) return bad(p.error, form)
  const [db, locale] = [await getSupabase(), await getLocale()]
  if (!db) return { error: 'generic' }
  const { data, error } = await db.auth.signUp({
    email: p.data.email, password: p.data.password,
    options: { data: { full_name: p.data.name, ui_locale: locale }, emailRedirectTo: callback(locale, '/onboarding') },
  })
  if (error) return { error: map(error), values: values(form) }
  if (data.session) return redirect({ href: '/onboarding', locale })
  return { sentTo: p.data.email }
}

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const p = z.object({ email, password: z.string().min(1).max(72) }).safeParse(Object.fromEntries(form))
  if (!p.success) return bad(p.error, form)
  const db = await getSupabase()
  if (!db) return { error: 'generic' }
  const { error } = await db.auth.signInWithPassword(p.data)
  if (error) return { error: map(error), values: values(form) }
  return redirect({ href: '/dashboard', locale: await getLocale() })
}

export async function requestReset(_: AuthState, form: FormData): Promise<AuthState> {
  const p = z.object({ email }).safeParse(Object.fromEntries(form))
  if (!p.success) return bad(p.error, form)
  const db = await getSupabase()
  if (!db) return { error: 'generic' }
  const { error } = await db.auth.resetPasswordForEmail(p.data.email, { redirectTo: callback(await getLocale(), '/reset-password') })
  return error ? { error: map(error), values: values(form) } : { sentTo: p.data.email }
}

export async function setPassword(_: AuthState, form: FormData): Promise<AuthState> {
  const p = z.object({ password }).safeParse(Object.fromEntries(form))
  if (!p.success) return bad(p.error, form)
  const db = await getSupabase()
  if (!db || !(await db.auth.getUser()).data.user) return { error: 'session' }
  const { error } = await db.auth.updateUser({ password: p.data.password })
  if (error) return { error: map(error) }
  return redirect({ href: '/dashboard', locale: await getLocale() })
}

export async function signInWithGoogle() {
  const [db, locale] = [await getSupabase(), await getLocale()]
  if (!db || !googleEnabled) return
  const { data, error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: callback(locale, '/dashboard') } })
  if (error || !data.url) redirect({ href: '/login?error=link', locale })
  else go(data.url)
}

export async function signOut() {
  await (await getSupabase())?.auth.signOut({ scope: 'local' })
  redirect({ href: '/', locale: await getLocale() })
}

/** Deletes the learner's account and everything in it. Asks for the password again when the account has one. */
export async function deleteAccount(form: { email: string; password: string }): Promise<{ error: ErrorKey } | undefined> {
  const p = z.object({ email, password: z.string().max(72) }).safeParse(form)
  if (!p.success) return { error: 'wrongEmail' }
  const db = await getSupabase()
  const user = (await db?.auth.getUser())?.data.user
  if (!db || !user) return { error: 'session' }
  if (user.email?.toLowerCase() !== p.data.email) return { error: 'wrongEmail' }
  if (user.identities?.some((i) => i.provider === 'email')) {
    const { error } = await db.auth.signInWithPassword({ email: p.data.email, password: p.data.password })
    if (error) return { error: error.status === 429 ? 'rate' : 'wrongPassword' }
  }
  const r = await rpc('delete_account', { p_email: p.data.email })
  if (!r.ok) return { error: r.error }
  await db.auth.signOut({ scope: 'local' })
  return redirect({ href: '/login?deleted=1', locale: await getLocale() })
}
