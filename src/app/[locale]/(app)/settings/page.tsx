import { getTranslations } from 'next-intl/server'
import { SettingsForm } from '@/components/settings-form'
import { buttonClass, Card } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getDashboard } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('settings'))('title') }
}

export default async function SettingsPage() {
  const [{ profile: p }, d, t] = await Promise.all([requireLearner(), getDashboard(), getTranslations('settings')])
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <h1 className="text-3xl sm:text-4xl">{t('title')}</h1>
      <SettingsForm initial={{
        full_name: p.full_name, goals: p.goals, daily_minutes: p.daily_minutes, target_level: p.target_level,
        // A date that has passed is no longer a target.
        target_date: p.target_date && p.target_date > d.today ? p.target_date : null,
        native_language: p.native_language ?? 'uz', accent: p.accent, practice_style: p.practice_style ?? 'balanced',
      }} />
      <Card className="grid justify-items-start gap-3"><h2 className="text-lg">{t('level')}</h2><p className="text-ink-soft">{t('retakeNote')}</p><Link href="/placement" className={buttonClass('secondary')}>{t('retake')}</Link></Card>
    </div>
  )
}
