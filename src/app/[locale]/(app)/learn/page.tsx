import { Check, Lock } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { Star } from '@/components/mosaic'
import { Link } from '@/i18n/navigation'
import { getPath } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'
import { LEVELS, type PathLesson } from '@/lib/types'

export async function generateMetadata() {
  return { title: (await getTranslations('learn'))('title') }
}

export default async function LearnPage() {
  const [{ level }, path, t, locale] = await Promise.all([requireLearner(), getPath(), getTranslations(), getLocale()])
  const status = (l: PathLesson) => {
    const p = Math.round((l.best_score ?? 0) * 100)
    if (l.in_progress) return t('learn.inProgress')
    if (l.passed) return t('learn.passed', { p })
    if (!l.unlocked) return t('learn.locked')
    return l.best_score !== null ? t('learn.tried', { p }) : t('learn.open')
  }
  return (
    <div className="mx-auto grid max-w-3xl gap-8">
      <div className="grid gap-2"><h1 className="text-3xl sm:text-4xl">{t('learn.title')}</h1><p className="text-lg text-ink-soft">{t('learn.lead')}</p></div>
      {LEVELS.map((lv) => {
        const lessons = path.filter((l) => l.level === lv)
        const here = lv === level
        return (
          <section key={lv} aria-labelledby={`level-${lv}`} className={`rounded-card border p-5 sm:p-6 ${here ? 'border-2 border-brand bg-surface shadow-card' : 'border-line bg-surface'}`}>
            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 id={`level-${lv}`} className="text-xl">{lv} · {t(`levels.${lv}`)}</h2>
              {here && <span className="rounded-full bg-brand-tint px-3 py-0.5 text-sm font-semibold text-brand-strong">{t('learn.youAreHere')}</span>}
            </div>
            {lessons.length === 0 && <p className="text-ink-soft">{t('learn.noLessons')}</p>}
            <ol className="relative grid gap-1 before:absolute before:bottom-9 before:left-6 before:top-9 before:w-0.5 before:bg-line">
              {lessons.map((l, i) => {
                const body = (
                  <>
                    <span className="relative grid place-items-center bg-surface py-0.5"><Star filled={l.passed || l.unlocked} className={`size-12 ${l.passed ? 'text-tile' : l.unlocked ? 'text-brand' : 'text-line'}`}>
                      {l.passed ? <Check aria-hidden className="size-5 text-white" /> : l.unlocked ? <span className="font-display font-bold text-white">{i + 1}</span> : <Lock aria-hidden className="size-4 text-ink-soft" />}</Star></span>
                    <span className="min-w-0 py-2"><span lang="en" className="block font-display text-lg font-semibold">{l.title}</span><span className="block text-ink-soft">{l.objective[locale]}</span><span className="block text-sm font-medium text-ink-soft">{status(l)} · {t('common.minutes', { n: l.minutes })}</span></span>
                  </>
                )
                const cls = 'grid grid-cols-[3rem_1fr] items-center gap-4 rounded-control'
                return <li key={l.lesson_id}>{l.unlocked ? <Link href={`/learn/${l.slug}`} className={`${cls} hover:text-brand-strong`}>{body}</Link> : <div className={cls}>{body}</div>}</li>
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
