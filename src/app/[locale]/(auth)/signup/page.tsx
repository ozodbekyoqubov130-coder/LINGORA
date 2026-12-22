import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { AuthForm } from '@/components/auth-form'
import { Google } from '@/components/google'
import { Link } from '@/i18n/navigation'
import { emailSignup } from '@/lib/env'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('auth'))('signupTitle'), robots: { index: true } }
}

export default async function Page() {
  if (emailSignup) return <><Google /><AuthForm mode="signup" /></>
  const t = await getTranslations('auth')
  const link = 'underline underline-offset-4'
  return (
    <>
      <div className="grid gap-2"><h1 className="text-3xl">{t('signupTitle')}</h1><p className="text-ink-soft">{t('googleLead')}</p></div>
      <Google alone />
      <p className="text-ink-soft">{t.rich('agree', { terms: (c) => <Link href="/terms" className={link}>{c}</Link>, privacy: (c) => <Link href="/privacy" className={link}>{c}</Link> })}</p>
      <p>{t('haveAccount')} <Link href="/login" className={`font-medium text-brand-strong ${link}`}>{t('login')}</Link></p>
    </>
  )
}
