'use client'
import { useTranslations } from 'next-intl'
import { useActionState } from 'react'
import { requestReset, setPassword, signIn, signUp, type AuthState } from '@/actions/auth'
import { Link } from '@/i18n/navigation'
import { Button, Field, inputClass, Notice } from './ui'

const MODES = {
  login: { action: signIn, title: 'loginTitle', submit: 'login', fields: ['email', 'password'] },
  signup: { action: signUp, title: 'signupTitle', submit: 'signup', fields: ['name', 'email', 'password'] },
  forgot: { action: requestReset, title: 'forgotTitle', submit: 'sendLink', fields: ['email'] },
  reset: { action: setPassword, title: 'resetTitle', submit: 'setPassword', fields: ['password'] },
} as const

export function AuthForm({ mode, linkProblem }: { mode: keyof typeof MODES; linkProblem?: boolean }) {
  const t = useTranslations()
  const m = MODES[mode]
  const fields: readonly string[] = m.fields
  const [state, action, pending] = useActionState<AuthState, FormData>(m.action, {})

  if (state.sentTo) return (
    <div role="status" className="grid gap-3"><h1 className="text-3xl">{t('auth.checkTitle')}</h1>
      <p className="text-lg text-ink-soft">{t(mode === 'signup' ? 'auth.checkSignup' : 'auth.checkReset', { email: state.sentTo })}</p></div>
  )
  const err = (f: 'name' | 'email' | 'password') => (state.fields?.includes(f) ? t(`errors.${f}`) : undefined)
  const aria = (f: 'name' | 'email' | 'password') => ({ id: f, name: f, className: inputClass, 'aria-invalid': !!err(f) || undefined, 'aria-describedby': err(f) || (f === 'password' && mode !== 'login') ? `${f}-note` : undefined })
  return (
    <>
      <h1 className="text-3xl">{t(`auth.${m.title}`)}</h1>
      {mode === 'forgot' && <p className="-mt-3 text-ink-soft">{t('auth.forgotLead')}</p>}
      {linkProblem && !state.error && <Notice>{t('auth.linkProblem')}</Notice>}
      {state.error && <Notice tone="error">{t(`errors.${state.error}`)}</Notice>}
      <form action={action} noValidate className="grid gap-5">
        {fields.includes('name') && <Field id="name" label={t('auth.name')} error={err('name')}><input {...aria('name')} autoComplete="name" defaultValue={state.values?.name} /></Field>}
        {fields.includes('email') && <Field id="email" label={t('auth.email')} error={err('email')}><input {...aria('email')} type="email" autoComplete="email" inputMode="email" defaultValue={state.values?.email} /></Field>}
        {fields.includes('password') && (
          <Field id="password" label={t(mode === 'reset' ? 'auth.newPassword' : 'auth.password')} hint={mode === 'login' ? undefined : t('auth.passwordHint')} error={err('password')}>
            <input {...aria('password')} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </Field>
        )}
        {mode === 'signup' && <p className="text-ink-soft">{t.rich('auth.agree', { terms: (c) => <Link href="/terms" className="underline underline-offset-4">{c}</Link>, privacy: (c) => <Link href="/privacy" className="underline underline-offset-4">{c}</Link> })}</p>}
        <Button type="submit" busy={pending}>{t(`auth.${m.submit}`)}</Button>
      </form>
      {mode === 'login' && <p className="flex flex-wrap justify-between gap-x-6 gap-y-2"><Link href="/forgot-password" className="font-medium text-brand-strong underline underline-offset-4">{t('auth.forgot')}</Link>
        <span>{t('auth.noAccount')} <Link href="/signup" className="font-medium text-brand-strong underline underline-offset-4">{t('auth.signup')}</Link></span></p>}
      {mode === 'signup' && <p>{t('auth.haveAccount')} <Link href="/login" className="font-medium text-brand-strong underline underline-offset-4">{t('auth.login')}</Link></p>}
    </>
  )
}
