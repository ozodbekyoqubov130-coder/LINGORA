import { getLocale, getTranslations } from 'next-intl/server'
import { Star } from '@/components/mosaic'
import { buttonClass, Card } from '@/components/ui'
import { Link, redirect } from '@/i18n/navigation'
import { getDashboard } from '@/lib/data'
import { SKILLS } from '@/lib/types'

export default async function Page() {
  const [{ assessment: a }, t] = await Promise.all([getDashboard(), getTranslations()])
  if (!a) return redirect({ href: '/placement', locale: await getLocale() })
  const band = a.confidence >= 0.75 ? 'high' : a.confidence >= 0.55 ? 'medium' : 'low'
  return (
    <div className="grid gap-6 pt-6 sm:pt-12">
      <Star className="size-24 animate-light text-brand"><span className="font-display text-3xl font-bold text-white">{a.level}</span></Star>
      <div className="grid gap-2">
        <h1 className="text-3xl sm:text-4xl">{t('result.title', { level: a.level })}</h1>
        {a.level === 'C1' && <p className="text-lg text-ink-soft">{t('result.capped')}</p>}
      </div>
      <Card className="grid gap-1.5"><h2 className="text-lg">{t('result.confidence')}: {t(`result.${band}`)}</h2><p className="text-ink-soft">{t('result.confidenceNote', { level: a.level, p: Math.round(a.confidence * 100) })}</p></Card>
      <Card>
        <h2 className="mb-3 text-lg">{t('result.skillsTitle')}</h2>
        <ul className="divide-y divide-line">
          {SKILLS.map((s) => {
            const p = a.skill_profile[s]
            const k = !p ? 'none' : p.delta >= 0.12 ? 'strong' : p.delta <= -0.12 ? 'weak' : 'even'
            return <li key={s} className="flex flex-wrap justify-between gap-x-4 py-3"><span className="font-medium">{t(`skills.${s}`)}</span><span className={{ none: 'text-ink-soft', strong: 'font-medium text-(--right)', weak: 'font-medium text-brand-strong', even: '' }[k]}>{t(`result.${k}`)}</span></li>
          })}
        </ul>
      </Card>
      <p className="text-ink-soft">{t('result.disclaimer')}</p>
      <div className="flex flex-wrap gap-3"><Link href="/plan" className={buttonClass()}>{t('result.seePlan')}</Link><Link href="/dashboard" className={buttonClass('secondary')}>{t('result.start')}</Link></div>
    </div>
  )
}
