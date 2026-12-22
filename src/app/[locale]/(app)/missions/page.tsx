import { Check } from 'lucide-react'
import { getFormatter, getTranslations } from 'next-intl/server'
import { Claim } from '@/components/claim'
import { Star } from '@/components/mosaic'
import { ClaimMission } from '@/components/social'
import { Bar, Card, Notice } from '@/components/ui'
import { getMissions } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('missions'))('title') }
}

export default async function MissionsPage() {
  const [, m, t, f] = await Promise.all([requireLearner(), getMissions(), getTranslations(), getFormatter()])
  const c = m.challenge
  const row = (key: string, title: string, goal: number, progress: number, reward: number, claimed: boolean, claim: React.ReactNode) => (
    <li key={key} className="grid gap-2 border-t border-line py-4 first:border-0 first:pt-0 last:pb-0">
      <p className="flex justify-between gap-4"><span className="font-medium">{title}</span><span className="shrink-0 text-ink-soft">{Math.min(progress, goal)} / {goal}</span></p>
      <Bar value={progress / goal} label={title} className="bg-violet" />
      {claimed ? <p className="flex items-center gap-1.5 font-medium text-(--right)"><Check aria-hidden className="size-4.5" />{t('dashboard.claimed')}</p> : progress >= goal ? <div>{claim}</div> : <p className="text-ink-soft">{t('dashboard.reward', { n: reward })}</p>}
    </li>
  )
  const list = (period: 'day' | 'week') => m.missions.filter((x) => x.period === period).map((x) => row(x.key, t(`missions.${x.key}`, { n: x.goal }), x.goal, x.progress, x.reward, x.claimed, <ClaimMission id={x.key} reward={x.reward} />))
  const earned = m.achievements.filter((a) => a.earned_at).length
  const name = (k: string) => t(`missions.a_${k}` as 'missions.a_lesson_1')
  return (
    <div className="grid gap-5">
      <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('missions.title')}</h1><p className="text-lg text-ink-soft">{t('missions.lead')}</p></div>
      {m.new.length > 0 && <Notice tone="success">{t('missions.new')} {m.new.map(name).join(', ')}</Notice>}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card className="grid gap-4"><h2 className="text-xl">{t('missions.today')}</h2><ul>{row('challenge', t(`dashboard.${c.kind}`, { n: c.goal }), c.goal, c.progress, c.reward, c.claimed, <Claim reward={c.reward} />)}{list('day')}</ul></Card>
        <Card className="grid gap-4"><h2 className="text-xl">{t('missions.week')}</h2><ul>{list('week')}</ul></Card>
      </div>
      <Card className="grid gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="text-xl">{t('missions.achievements')}</h2><p className="text-ink-soft">{t('missions.earned', { n: earned, total: m.achievements.length })} {t('missions.streak', { n: m.streak.best })}</p></div>
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">{m.achievements.map((a) => (
          <li key={a.key} className="flex gap-3.5">
            <Star filled={!!a.earned_at} className={`size-12 ${a.earned_at ? 'text-tile' : 'text-line'}`}>{a.earned_at && <Check aria-hidden className="size-5 text-white" />}</Star>
            <div className="grid grow content-center gap-1"><p className="font-medium">{name(a.key)}</p>{a.earned_at ? <p className="text-sm text-ink-soft">{t('missions.on', { date: f.dateTime(new Date(a.earned_at), { dateStyle: 'medium' }) })}</p>
              : <><Bar value={a.progress / a.goal} label={name(a.key)} /><p className="text-sm text-ink-soft">{f.number(a.progress)} / {f.number(a.goal)}</p></>}</div>
          </li>
        ))}</ul>
      </Card>
    </div>
  )
}
