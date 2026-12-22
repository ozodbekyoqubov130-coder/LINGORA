import { languageModel } from '@/ai'
import { Check, Flame, Lock } from 'lucide-react'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { Claim } from '@/components/claim'
import { Max } from '@/components/max'
import { Mosaic, Star } from '@/components/mosaic'
import { Bar, buttonClass, Card } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getDashboard, getPath } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'
import { LEVELS, SKILLS } from '@/lib/types'

const MIN_ANSWERS = 5
const XP_STEPS = [50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000]

export async function generateMetadata() {
  return { title: (await getTranslations('nav'))('home') }
}

export default async function DashboardPage() {
  const [{ profile, level }, d, path, t, f, locale] = await Promise.all([requireLearner(), getDashboard(), getPath(), getTranslations(), getFormatter(), getLocale()])
  const hour = Number(new Intl.DateTimeFormat('en', { hour: 'numeric', hourCycle: 'h23', timeZone: profile.timezone }).format(new Date()))
  const greeting = hour < 12 ? 'morning' : hour < 18 ? 'day' : 'evening'

  const inLevel = path.filter((l) => l.level === level)
  const done = inLevel.filter((l) => l.passed).length
  const open = path.find((l) => l.in_progress && l.unlocked) ?? inLevel.find((l) => !l.passed && l.unlocked)
  // Everything available is passed: suggest the lesson with the lowest score.
  const review = path.filter((l) => l.passed).sort((a, b) => (a.best_score ?? 0) - (b.best_score ?? 0))[0] ?? path.at(-1)
  const next = open ?? review
  const mode = !open ? 'review' : open.in_progress ? 'resume' : 'start'

  const minutes = Math.floor(d.activity.active_seconds / 60)
  const goal = profile.daily_minutes
  const share = Math.min(1, d.activity.active_seconds / 60 / goal)
  const peak = Math.max(...d.week.map((w) => w.xp), 1)
  const milestone = XP_STEPS.find((n) => n > d.total_xp)
  const nextLevel = LEVELS[LEVELS.indexOf(level) + 1]
  const c = d.challenge

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-1">
        <h1 className="text-3xl sm:text-4xl">{t(`dashboard.${greeting}`, { name: profile.full_name.split(' ')[0] || 'Lingora' })}</h1>
        <p className="flex items-center gap-3 text-ink-soft">{t(d.assessment ? 'dashboard.estimated' : 'dashboard.selfRated')}
          <span className="rounded-full bg-brand px-3 py-1 font-display font-bold text-white dark:bg-[#3d63f5]">{d.assessment?.level ?? level}</span></p>
      </div>

      {!d.assessment && (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-violet bg-violet-tint">
          <div className="max-w-xl"><h2 className="text-lg">{t('dashboard.takeTest')}</h2><p>{t('dashboard.takeTestLead')}</p></div>
          <Link href="/placement" className={buttonClass('secondary')}>{t('landing.cta')}</Link>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.9fr_1fr]">
        {next && (
          <section className="relative grid content-between gap-8 overflow-hidden rounded-card bg-night p-6 text-white sm:p-8">
            <Mosaic cols={4} rows={5} lit={path.filter((l) => l.passed).length} order={[5, 9, 13, 6, 10, 14, 1, 17, 2, 18, 8, 12, 4, 16, 0]} className="pointer-events-none absolute -right-10 -top-8 h-[125%] text-[#8fa6ff] opacity-60 max-sm:hidden" />
            <div className="relative grid max-w-lg gap-3">
              <p className="font-medium text-[#b9c4f2]">{open ? t(mode === 'resume' ? 'dashboard.resumeUp' : 'dashboard.nextUp') : t('dashboard.allDone')}</p>
              <h2 lang="en" className="text-3xl sm:text-4xl">{next.title}</h2>
              <p className="text-lg text-[#dfe5ff]">{open ? next.objective[locale] : t('dashboard.allDoneLead')}</p>
            </div>
            <div className="relative flex flex-wrap items-center gap-4"><Link href={`/learn/${next.slug}`} className={buttonClass('light', 'px-7')}>{t(`dashboard.${mode}`)}</Link><span className="text-[#b9c4f2]">{next.level} · {t('common.minutes', { n: next.minutes })}</span></div>
          </section>
        )}
        <Card className="grid content-start gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="text-lg">{t('dashboard.today')}</h2><Link href="/plan" className="font-medium text-brand-strong underline underline-offset-4">{t('dashboard.seePlan')}</Link></div>
          <div className="flex items-center gap-4">
            <svg viewBox="0 0 80 80" className="size-20 shrink-0 -rotate-90" aria-hidden>
              <circle cx="40" cy="40" r="34" fill="none" stroke="var(--sunken)" strokeWidth="9" />
              {share > 0 && <circle cx="40" cy="40" r="34" fill="none" stroke={share >= 1 ? 'var(--right)' : 'var(--brand)'} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${share * 213.6} 213.6`} />}
            </svg>
            <div><p className="font-display text-xl font-semibold">{t('dashboard.goal', { done: minutes, goal })}</p><p className="text-ink-soft">{share >= 1 ? t('dashboard.goalDone') : t('dashboard.goalLeft', { n: goal - minutes })}</p></div>
          </div>
          <div className="grid gap-3 border-t border-line pt-4">
            <p className="flex items-center gap-2 font-semibold"><Flame aria-hidden className={`size-5 ${d.streak ? 'text-gold' : 'text-ink-soft'}`} />{t('dashboard.streak', { n: d.streak })}</p>
            <ol className="flex justify-between">
              {d.week.map((w) => (
                <li key={w.day} className="grid justify-items-center gap-1 text-sm text-ink-soft">
                  <Star filled={w.active} className={`size-8 ${w.active ? 'text-gold' : 'text-line'}`}>{w.active && <Check className="size-3.5 text-[#0c1640]" aria-label="✓" />}</Star>
                  <span className={w.day === d.today ? 'font-bold text-ink' : ''}>{f.dateTime(new Date(w.day), { weekday: 'short', timeZone: 'UTC' })}</span>
                </li>
              ))}
            </ol>
            <p className="text-sm text-ink-soft">{t('dashboard.streakHint')}</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
      <Card className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <Max mood="idle" className="size-24 shrink-0" />
        <div className="min-w-48 flex-1"><h2 className="text-xl">{t('talk.title')}</h2><p className="text-ink-soft">{t('talk.cardLead')}</p></div>
        <Link href="/talk" className={buttonClass('primary')}>{t('talk.start')}</Link>
      </Card>
      <Card className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="min-w-48 flex-1"><h2 className="text-xl">{t('dashboard.ieltsTitle')}</h2><p className="text-ink-soft">{t('dashboard.ieltsLead')}</p></div>
        <Link href="/ielts" className={buttonClass('secondary')}>{t('dashboard.ieltsGo')}</Link>
      </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.9fr_1fr]">
        <div className="grid content-start gap-5">
        <Card className="grid content-start gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="text-lg">{t('dashboard.pathTitle', { level })}</h2><Link href="/learn" className="font-medium text-brand-strong underline underline-offset-4">{t('dashboard.seePath')}</Link></div>
          {inLevel.length ? (
            <>
              <Bar value={done / inLevel.length} label={t('dashboard.pathProgress', { done, total: inLevel.length })} />
              <ul className="grid gap-1">
                {inLevel.map((l) => (
                  <li key={l.lesson_id} className="flex items-center gap-3 py-1.5">
                    <Star filled={l.passed || l.unlocked} className={`size-9 ${l.passed ? 'text-tile' : l.unlocked ? 'text-brand' : 'text-line'}`}>{l.passed ? <Check aria-hidden className="size-4 text-white" /> : !l.unlocked && <Lock aria-hidden className="size-3.5 text-ink-soft" />}</Star>
                    {l.unlocked ? <Link lang="en" href={`/learn/${l.slug}`} className="font-medium hover:text-brand-strong hover:underline">{l.title}</Link> : <span lang="en" className="text-ink-soft">{l.title}</span>}
                  </li>
                ))}
              </ul>
              <p className="text-ink-soft">{t('dashboard.pathProgress', { done, total: inLevel.length })}. {nextLevel && done < inLevel.length && t('dashboard.nextLevel', { level: nextLevel })}</p>
            </>
          ) : <p className="text-ink-soft">{t('learn.noLessons')}</p>}
        </Card>
        {languageModel() && (
          <Card className="grid gap-4">
            <div className="grid gap-1"><h2 className="text-lg">{t('dashboard.aiTitle')}</h2><p className="text-ink-soft">{t('dashboard.aiLead')}</p></div>
            <div className="flex flex-wrap gap-3"><Link href="/tutor" className={buttonClass('primary')}>{t('dashboard.aiTalk')}</Link><Link href="/writing" className={buttonClass('secondary')}>{t('dashboard.aiWrite')}</Link></div>
          </Card>
        )}
        </div>
        <div className="grid content-start gap-5">
        <Card className="grid gap-4">
          <h2 className="text-lg">{t('dashboard.wordsTitle')}</h2>
          <p className="font-display text-xl font-semibold">{t(d.words.total ? 'dashboard.wordsDue' : 'dashboard.wordsNone', { n: d.words.due })}</p>
          {d.words.due > 0 ? <Link href="/words/review" className={buttonClass('primary')}>{t('words.reviewNow')}</Link>
            : <Link href="/words" className={buttonClass('secondary')}>{t(d.words.total ? 'words.toWords' : 'words.learnNew')}</Link>}
        </Card>
        <Card className="grid gap-4">
          <h2 className="text-lg">{t('dashboard.challenge')}</h2>
          <p className="font-display text-xl font-semibold">{t(`dashboard.${c.kind}`, { n: c.goal })}</p>
          <div className="grid gap-1.5"><Bar value={c.progress / c.goal} label={t('dashboard.challenge')} className="bg-violet" /><p className="text-ink-soft">{Math.min(c.progress, c.goal)} / {c.goal}</p></div>
          {c.claimed ? <p className="font-medium text-(--right)">{t('dashboard.claimed')}</p> : c.progress >= c.goal ? <Claim reward={c.reward} /> : <p className="text-ink-soft">{t('dashboard.reward', { n: c.reward })}</p>}
          <p className="flex flex-wrap gap-x-5 border-t border-line pt-4"><Link href="/missions" className="font-medium text-brand-strong underline underline-offset-4">{t('missions.title')}</Link><Link href="/friends" className="font-medium text-brand-strong underline underline-offset-4">{t('social.title')}</Link></p>
        </Card>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="grid content-start gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="text-lg">{t('dashboard.skillsTitle')}</h2><Link href="/progress" className="font-medium text-brand-strong underline underline-offset-4">{t('dashboard.seeProgress')}</Link></div>
          <ul className="grid gap-4">
            {SKILLS.map((s) => {
              const k = d.skills[s]
              const enough = k && k.answered >= MIN_ANSWERS
              return (
                <li key={s} className="grid gap-1.5">
                  <p className="flex flex-wrap justify-between gap-x-3"><span className="font-medium">{t(`skills.${s}`)}</span>
                    <span className={enough ? 'font-semibold' : 'text-ink-soft'}>{enough ? `${Math.round(k.accuracy * 100)}%` : k ? t('dashboard.needMore', { n: MIN_ANSWERS - k.answered }) : t('dashboard.noPractice')}</span></p>
                  {enough && <Bar value={k.accuracy} label={t(`skills.${s}`)} />}
                </li>
              )
            })}
          </ul>
        </Card>
        <Card className="grid content-start gap-6">
          <div className="grid gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="text-lg">{t('dashboard.weekTitle')}</h2><p className="text-ink-soft">{t('dashboard.totalXp')}: <strong className="text-gold-ink">{f.number(d.total_xp)}</strong></p></div>
            {d.week.some((w) => w.xp) ? (
              <ol className="grid h-36 grid-cols-7 items-end gap-2">
                {d.week.map((w) => (
                  <li key={w.day} className="grid h-full grid-rows-[1fr_auto] items-end gap-1 text-center text-sm text-ink-soft">
                    <div className="flex h-full flex-col justify-end gap-1">{w.xp > 0 && <span className="font-medium text-ink">{w.xp}</span>}<div className={`rounded-t-md ${w.xp ? 'bg-gold' : 'bg-line'}`} style={{ height: w.xp ? `${Math.max(6, (w.xp / peak) * 72)}%` : 3 }} /></div>
                    <span>{f.dateTime(new Date(w.day), { weekday: 'short', timeZone: 'UTC' })}</span>
                  </li>
                ))}
              </ol>
            ) : <p className="text-ink-soft">{t('dashboard.weekEmpty')}</p>}
            {milestone && <p className="text-ink-soft">{t('dashboard.milestones')}: <strong className="text-ink">{t('dashboard.mXp', { n: f.number(milestone) })}</strong>. {t('dashboard.mXpLeft', { n: f.number(milestone - d.total_xp) })}.</p>}
          </div>
          <div className="grid gap-2 border-t border-line pt-5">
            <h2 className="text-lg">{t('dashboard.weakTitle')}</h2>
            {d.weak_topics.length ? (
              <>
                <ul className="grid gap-1">{d.weak_topics.map((w) => (
                  <li key={w.topic}>{w.grammar ? <Link href={`/grammar/${w.topic}`} className="font-medium text-brand-strong underline underline-offset-4">{t(`topics.${w.topic}` as 'topics.to_be')}</Link> : t(`topics.${w.topic}` as 'topics.to_be')} <span className="text-ink-soft">({t('dashboard.weakItem', { wrong: w.wrong, n: w.answered })})</span></li>
                ))}</ul>
                <Link href="/practice/mistakes" className={buttonClass('secondary', 'mt-1 justify-self-start')}>{t('dashboard.practiseThese')}</Link>
              </>
            ) : <p className="text-ink-soft">{t('dashboard.weakNone')}</p>}
          </div>
        </Card>
      </div>
    </div>
  )
}
