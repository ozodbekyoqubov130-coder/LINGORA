import { getFormatter, getTranslations } from 'next-intl/server'
import { Star } from '@/components/mosaic'
import { Bar, buttonClass, Card } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getDashboard } from '@/lib/data'
import { buildPlan } from '@/lib/plan'
import { requireLearner } from '@/lib/supabase'
import type { Skill } from '@/lib/types'

const DOT: Record<Skill, string> = { grammar: 'text-brand', vocabulary: 'text-violet', reading: 'text-tile', listening: 'text-gold', writing: 'text-wrong', speaking: 'text-(--right)' }

export async function generateMetadata() {
  return { title: (await getTranslations('plan'))('title') }
}

export default async function PlanPage() {
  const [{ profile, level }, d, t, f] = await Promise.all([requireLearner(), getDashboard(), getTranslations(), getFormatter()])
  const plan = buildPlan({
    level: d.assessment?.level ?? level, targetLevel: profile.target_level, targetDate: profile.target_date, dailyMinutes: profile.daily_minutes,
    goals: profile.goals, style: profile.practice_style, skillProfile: d.assessment?.skill_profile ?? null, today: d.today,
  })
  const month = (iso: string) => f.dateTime(new Date(iso), { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const day = (iso: string) => f.dateTime(new Date(iso), { dateStyle: 'long', timeZone: 'UTC' })
  const outside = plan.weekly.filter((w) => ['reading', 'listening', 'writing', 'speaking'].includes(w.skill))
  const target = plan.target
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-1">
        <div className="grid gap-2"><h1 className="text-3xl sm:text-4xl">{t('plan.title')}</h1><p className="text-lg text-ink-soft">{t('plan.lead', { min: profile.daily_minutes })}</p></div>
        <Link href="/settings" className={buttonClass('secondary')}>{t('plan.edit')}</Link>
      </div>
      <Card>
        <h2 className="mb-4 text-lg">{t('plan.week')} <span className="font-sans font-normal text-ink-soft">({t('plan.block', { n: plan.blockMinutes })})</span></h2>
        <ol className="grid gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-7">
          {[...plan.days, null].map((skills, i) => (
            <li key={i} className="grid content-start gap-2 border-t-2 border-line pt-3">
              <span className="font-display font-semibold">{t('plan.dayN', { n: i + 1 })}</span>
              {skills ? skills.map((s) => <span key={s} className="flex items-center gap-2"><Star className={`size-3.5 ${DOT[s]}`} />{t(`skills.${s}`)}</span>) : <span className="text-ink-soft">{t('plan.rest')}</span>}
            </li>
          ))}
        </ol>
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="grid content-start gap-4">
          <h2 className="text-lg">{t('plan.mix')}</h2>
          <ul className="grid gap-3.5">{plan.weekly.map((w) => <li key={w.skill} className="grid gap-1.5"><p className="flex justify-between gap-3"><span className="font-medium">{t(`skills.${w.skill}`)}</span><span>{t('common.minutes', { n: w.minutes })}</span></p><Bar value={w.minutes / plan.weekly[0].minutes} label={t(`skills.${w.skill}`)} /></li>)}</ul>
          {plan.weakest && <p className="rounded-control bg-brand-tint px-4 py-3">{t('plan.weakest', { skill: t(`skills.${plan.weakest}`) })}</p>}
        </Card>
        <Card className="grid content-start gap-3">
          {target ? (
            <>
              <h2 className="text-lg">{t('plan.target', { level: target.level })}</h2>
              <p className="font-display text-2xl font-semibold">{t('plan.hours', { lo: target.hours[0], hi: target.hours[1] })}</p>
              <p>{t('plan.finish', { from: month(target.finish[0]), to: month(target.finish[1]) })}</p>
              {target.onTrack === true && <p className="font-medium text-(--right)">{t('plan.onTrack', { date: day(profile.target_date!) })}</p>}
              {target.onTrack === false && <p className="rounded-control bg-gold-tint px-4 py-3">{t('plan.behind', { date: day(profile.target_date!), n: target.neededPerDay! })}</p>}
              <p className="text-ink-soft">{t('plan.basis')}</p>
            </>
          ) : <p className="text-ink-soft">{t('plan.noTarget')}</p>}
        </Card>
      </div>
      {outside.length > 0 && (
        <Card className="grid gap-3"><p>{t('plan.available')}</p>
          <ul className="grid gap-2">{outside.map((w) => <li key={w.skill} className="flex gap-3"><Star className={`mt-1 size-4 ${DOT[w.skill]}`} /><span><strong>{t(`skills.${w.skill}`)}.</strong> {t(`plan.tip_${w.skill as 'reading'}`)}{w.skill !== 'writing' && <> <Link href={`/${w.skill as 'reading'}`} className="font-medium text-brand-strong underline underline-offset-4">{t('plan.open')}</Link></>}</span></li>)}</ul></Card>
      )}
    </div>
  )
}
