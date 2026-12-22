'use client'
import { Check, X } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { finishPractice, startPractice, submitPractice } from '@/actions/practice'
import type { ErrorKey } from '@/actions/result'
import { Link } from '@/i18n/navigation'
import type { Practice, PracticeResult } from '@/lib/types'
import { ExerciseCard } from './exercise-card'
import { FocusHeader } from './focus-header'
import { Mosaic } from './mosaic'
import { Button, buttonClass, Card, Notice } from './ui'

type Phase = { at: 'intro' } | { at: 'exercise'; practice: Practice; index: number } | { at: 'result'; data: PracticeResult }

/** Grammar practice, a topic check, or practice of recurring mistakes (topic null). */
export function PracticePlayer({ topic, check, title, back, weak }: { topic: string | null; check: boolean; title: string; back: string; weak: string[] }) {
  const t = useTranslations()
  const locale = useLocale()
  const [phase, setPhase] = useState<Phase>({ at: 'intro' })
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()

  const finish = async (id: string) => {
    const r = await finishPractice(id).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (r.ok) setPhase({ at: 'result', data: r.data })
    else setError(r.error)
  }
  const begin = () => start(async () => {
    setError(undefined)
    const r = await startPractice(topic, check).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (!r.ok) return setError(r.error)
    const index = r.data.exercises.findIndex((e) => !r.data.answered.includes(e.id))
    if (index < 0) return finish(r.data.practice_id)
    setPhase({ at: 'exercise', practice: r.data, index })
  })
  const header = <FocusHeader href={back} exit={t('practice.exit')} step={phase.at === 'exercise' ? phase.index : undefined} total={phase.at === 'exercise' ? phase.practice.exercises.length : 0} />

  if (phase.at === 'exercise') {
    const { practice: p, index } = phase
    const e = p.exercises[index], last = index === p.exercises.length - 1
    return <>{header}<ExerciseCard key={e.id} exercise={e} last={last} finishing={pending} submit={(a) => submitPractice(p.practice_id, e.id, a)}
      onNext={() => (last ? start(() => finish(p.practice_id)) : setPhase({ ...phase, index: index + 1 }))} />{error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}</>
  }
  if (phase.at === 'result') {
    const r = phase.data
    return (
      <div className="animate-rise grid gap-6 pt-8">
        <div className="overflow-hidden rounded-card bg-night"><Mosaic cols={r.total} rows={1} lit={r.correct} className="block w-full text-[#8fa6ff]" /></div>
        <div className="grid gap-2" role="status">
          <h1 className="text-3xl sm:text-4xl">{t(check ? (r.passed ? 'practice.checkPassed' : 'practice.checkFailed') : 'practice.done')}</h1>
          <p className="text-lg text-ink-soft">{t('lesson.score', { n: r.correct, total: r.total })}{check && !r.passed && `. ${t('practice.checkNeeds')}`}</p>
        </div>
        {r.xp > 0 && <span className="justify-self-start rounded-full bg-gold-tint px-4 py-1.5 font-display text-lg font-bold text-gold-ink">+{t('common.xp', { n: r.xp })}</span>}
        <Card>
          <h2 className="mb-2 text-lg">{t('practice.answers')}</h2>
          <ol className="divide-y divide-line">{r.review.map((x, i) => (
            <li key={i} className="grid grid-cols-[1.5rem_1fr] gap-3 py-3">
              {x.correct ? <Check aria-label={t('lesson.right')} className="mt-0.5 size-5 text-(--right)" /> : <X aria-label={t('lesson.wrong')} className="mt-0.5 size-5 text-wrong" />}
              <div className="grid gap-0.5"><p lang="en">{x.prompt}</p><p lang="en" className="font-semibold">{x.answer}</p>
                {!x.correct && <p className="text-ink-soft">{t('practice.youWrote')} <span lang="en">{x.given}</span>. {x.feedback[locale]}</p>}</div>
            </li>
          ))}</ol>
        </Card>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setPhase({ at: 'intro' })}>{t('practice.more')}</Button>
          <Link href={back} className={buttonClass('secondary')}>{t('common.back')}</Link>
        </div>
      </div>
    )
  }
  return (
    <>
      {header}
      <div className="grid gap-6">
        <div className="grid gap-2"><h1 className="text-3xl sm:text-4xl">{title}</h1><p className="text-lg text-ink-soft">{t(check ? 'practice.checkLead' : topic ? 'practice.lead' : 'practice.mistakesLead')}</p></div>
        {weak.length > 0 && <Card><ul className="list-disc pl-5">{weak.map((w) => <li key={w}>{t(`topics.${w}` as 'topics.to_be')}</li>)}</ul></Card>}
        {error && <Notice tone={error === 'nothing' ? 'info' : 'error'}>{t(`errors.${error}`)}</Notice>}
        <Button busy={pending} onClick={begin} className="justify-self-start px-8">{t(check ? 'practice.startCheck' : 'practice.start')}</Button>
      </div>
    </>
  )
}
