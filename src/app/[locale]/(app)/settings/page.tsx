import { getTranslations } from 'next-intl/server'
import { WithdrawAi } from '@/components/ai-parts'
import { DeleteAccount } from '@/components/account'
import { SettingsForm } from '@/components/settings-form'
import { buttonClass, Card } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getDashboard, getRole } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('settings'))('title') }
}

export default async function SettingsPage() {
  const [{ profile: p, db }, d, t, tAi, role] = await Promise.all([requireLearner(), getDashboard(), getTranslations('settings'), getTranslations('ai'), getRole()])
  const user = (await db.auth.getUser()).data.user
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <h1 className="text-3xl sm:text-4xl">{t('title')}</h1>
      <SettingsForm initial={{
        full_name: p.full_name, goals: p.goals, daily_minutes: p.daily_minutes, target_level: p.target_level,
        // A date that has passed is no longer a target.
        target_date: p.target_date && p.target_date > d.today ? p.target_date : null,
        native_language: p.native_language ?? 'uz', accent: p.accent, practice_style: p.practice_style ?? 'balanced',
      }} />
      {p.ai_consent_at && <Card className="grid gap-3"><h2 className="text-lg">{tAi('settingsTitle')}</h2><p className="text-ink-soft">{tAi('settingsOn')}</p><WithdrawAi /></Card>}
      <Card className="grid justify-items-start gap-3"><h2 className="text-lg">{t('level')}</h2><p className="text-ink-soft">{t('retakeNote')}</p><Link href="/placement" className={buttonClass('secondary')}>{t('retake')}</Link></Card>
      <Card className="grid justify-items-start gap-4"><h2 className="text-lg">{t('data')}</h2><p className="text-ink-soft">{t('dataLead')}</p>
        <a href="/api/account" download className={buttonClass('secondary')}>{t('download')}</a><DeleteAccount hasPassword={!!user?.identities?.some((i) => i.provider === 'email')} />
        <p className="flex flex-wrap gap-x-5"><Link href="/privacy" className="font-medium text-brand-strong underline underline-offset-4">{t('privacy')}</Link><Link href="/terms" className="font-medium text-brand-strong underline underline-offset-4">{t('terms')}</Link></p></Card>
      {role && <Card className="grid justify-items-start gap-3"><h2 className="text-lg">{t('staff')}</h2><Link href="/admin" className={buttonClass('secondary')}>{t('openAdmin')}</Link></Card>}
    </div>
  )
}
