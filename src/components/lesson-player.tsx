'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { finishLesson, startLesson, submitAnswer } from '@/actions/learning'
import type { ErrorKey } from '@/actions/result'
import { Link } from '@/i18n/navigation'
import type { Accent, Exercise, LessonResult, Level, Localised } from '@/lib/types'
import { ExerciseCard } from './exercise-card'
import { ListenButton } from './listen'
import { Mosaic } from './mosaic'
import { FocusHeader } from './focus-header'
import { Button, buttonClass, Card, Notice } from './ui'

type Lesson = { id: string; title: string; level: Level; objective: Localised; explanation: Localised; examples: Localised[]; summary: Localised }
type Phase = { at: 'intro' } | { at: 'exercise'; run: string; index: number } | { at: 'result'; data: LessonResult }

export function LessonPlayer({ lesson, exercises, accent, resuming, grammarTopics }: { lesson: Lesson; exercises: Exercise[]; accent: Accent; resuming: boolean; grammarTopics: string[] }) {
  const t = useTranslations()
  const locale = useLocale()
  const [phase, setPhase] = useState<Phase>({ at: 'intro' })
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()

  const finish = async (run: string) => {
    const r = await finishLesson(run)
    if (r.ok) setPhase({ at: 'result', data: r.data })
    else setError(r.error)
  }
  const begin = () => start(async () => {
    setError(undefined)
    const r = await startLesson(lesson.id).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (!r.ok) return setError(r.error)
    const seen = new Set(r.data.answered.map((a) => a.exercise_id))
    const index = exercises.findIndex((e) => !seen.has(e.id))
    // Every exercise was answered but the result was never opened.
    if (index < 0) return finish(r.data.run_id)
    setPhase({ at: 'exercise', run: r.data.run_id, index })
  })

  const header = <FocusHeader href="/learn" exit={t('lesson.exit')} step={phase.at === 'exercise' ? phase.index : undefined} total={exercises.length} />

  if (phase.at === 'exercise') {
    const last = phase.index === exercises.length - 1
    return <>{header}<ExerciseCard key={exercises[phase.index].id} exercise={exercises[phase.index]} submit={(a) => submitAnswer(phase.run, exercises[phase.index].id, a)} last={last} finishing={pending}
      onNext={() => (last ? start(() => finish(phase.run)) : setPhase({ ...phase, index: phase.index + 1 }))} />{error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}</>
  }

  if (phase.at === 'result') {
    const r = phase.data
    return (
      <div className="animate-rise grid gap-6 pt-8">
        <div className="overflow-hidden rounded-card bg-night"><Mosaic cols={r.total} rows={1} lit={r.correct} className="block w-full text-[#8fa6ff]" /></div>
        <div className="grid gap-2" role="status">
          <h1 className="text-3xl sm:text-4xl">{t(r.passed ? 'lesson.passedTitle' : 'lesson.failedTitle')}</h1>
          <p className="text-lg text-ink-soft">{t('lesson.score', { n: r.correct, total: r.total })}</p>
          {!r.passed && <p>{t('lesson.failedLead')}</p>}
        </div>
        {(r.xp > 0 || r.opened_level) && (
          <div className="flex flex-wrap items-center gap-3">
            {r.xp > 0 && <span className="rounded-full bg-gold-tint px-4 py-1.5 font-display text-lg font-bold text-gold-ink">+{t('common.xp', { n: r.xp })}</span>}
            {r.opened_level && <span className="font-medium">{t('lesson.opened', { level: r.opened_level })}</span>}
          </div>
        )}
        <Card><h2 className="mb-1.5 text-lg">{t('lesson.remember')}</h2><p>{lesson.summary[locale]}</p></Card>
        {r.weak_topics.length > 0 && <Card><h2 className="mb-1.5 text-lg">{t('lesson.revise')}</h2><ul className="list-disc pl-5">{r.weak_topics.map((w) => <li key={w}>{grammarTopics.includes(w) ? <Link href={`/grammar/${w}`} className="font-medium text-brand-strong underline underline-offset-4">{t(`topics.${w}` as 'topics.to_be')}</Link> : t(`topics.${w}` as 'topics.to_be')}</li>)}</ul></Card>}
        <div className="flex flex-wrap gap-3">
          {!r.passed && <Button onClick={() => setPhase({ at: 'intro' })}>{t('lesson.again')}</Button>}
          <Link href="/dashboard" className={buttonClass(r.passed ? 'primary' : 'secondary')}>{t('lesson.toDashboard')}</Link>
          {r.passed && <Button variant="secondary" onClick={() => setPhase({ at: 'intro' })}>{t('lesson.again')}</Button>}
        </div>
      </div>
    )
  }

  return (
    <>
      {header}
      <article className="grid gap-7">
        <div className="grid gap-2"><p className="font-semibold text-brand-strong">{lesson.level}</p><h1 lang="en" className="text-3xl sm:text-4xl">{lesson.title}</h1><p className="text-lg text-ink-soft">{lesson.objective[locale]}</p></div>
        <p className="text-lg leading-relaxed">{lesson.explanation[locale]}</p>
        <Card>
          <h2 className="mb-2 text-lg">{t('lesson.examples')}</h2>
          <ul className="divide-y divide-line">
            {lesson.examples.map((e) => (
              <li key={e.en} className="flex items-center justify-between gap-4 py-3">
                <span><span lang="en" className="block font-display text-lg font-semibold">{e.en}</span>{locale !== 'en' && <span className="text-ink-soft">{e[locale]}</span>}</span>
                <ListenButton text={e.en} accent={accent} />
              </li>
            ))}
          </ul>
        </Card>
        {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
        <Button busy={pending} onClick={begin} className="justify-self-start px-8">{t(resuming ? 'lesson.resume' : 'lesson.start')}</Button>
      </article>
    </>
  )
}
