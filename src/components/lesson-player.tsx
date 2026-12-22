'use client'
import { Check, Volume2, X } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState, useTransition } from 'react'
import { finishLesson, startLesson, submitAnswer } from '@/actions/learning'
import type { ErrorKey } from '@/actions/result'
import { Link } from '@/i18n/navigation'
import type { Accent, AnswerResult, Exercise, LessonResult, Level, Localised } from '@/lib/types'
import { useSpeech } from '@/lib/use-speech'
import { Mosaic } from './mosaic'
import { Bar, Button, buttonClass, Card, inputClass, Notice, Option } from './ui'

type Lesson = { id: string; title: string; level: Level; objective: Localised; explanation: Localised; examples: Localised[]; summary: Localised }
type Phase = { at: 'intro' } | { at: 'exercise'; run: string; index: number } | { at: 'result'; data: LessonResult }

export function LessonPlayer({ lesson, exercises, accent, resuming }: { lesson: Lesson; exercises: Exercise[]; accent: Accent; resuming: boolean }) {
  const t = useTranslations()
  const locale = useLocale()
  const speech = useSpeech(accent)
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

  const header = (
    <div className="mb-8 flex items-center gap-4">
      <Link href="/learn" aria-label={t('lesson.exit')} title={t('lesson.exit')} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-brand-tint"><X aria-hidden className="size-6" /></Link>
      {phase.at === 'exercise' && <><div className="grow"><Bar value={phase.index / exercises.length} label={t('lesson.progress', { n: phase.index + 1, total: exercises.length })} /></div><span className="text-ink-soft">{phase.index + 1}/{exercises.length}</span></>}
    </div>
  )

  if (phase.at === 'exercise') {
    const last = phase.index === exercises.length - 1
    return <>{header}<ExerciseCard key={exercises[phase.index].id} exercise={exercises[phase.index]} run={phase.run} last={last} finishing={pending}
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
        {r.weak_topics.length > 0 && <Card><h2 className="mb-1.5 text-lg">{t('lesson.revise')}</h2><ul className="list-disc pl-5">{r.weak_topics.map((w) => <li key={w}>{t(`topics.${w}` as 'topics.to_be')}</li>)}</ul></Card>}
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
                {speech.available && <button type="button" onClick={() => speech.speak(e.en)} aria-label={`${t('common.listen')}: ${e.en}`} className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-tint text-brand-strong"><Volume2 aria-hidden className="size-5" /></button>}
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

function ExerciseCard({ exercise: e, run, last, finishing, onNext }: { exercise: Exercise; run: string; last: boolean; finishing: boolean; onNext: () => void }) {
  const t = useTranslations()
  const locale = useLocale()
  const [text, setText] = useState('')
  const [order, setOrder] = useState<number[]>([])
  const [result, setResult] = useState<AnswerResult>()
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  const heading = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const options = e.options ?? []
  const answer = e.kind === 'order' ? (order.length === options.length ? order.map((i) => options[i]).join(' ') : '') : text.trim()
  const locked = !!result || pending

  useEffect(() => { heading.current?.focus() }, [])
  useEffect(() => { if (result) next.current?.focus() }, [result])

  const check = () => start(async () => {
    setError(undefined)
    const r = await submitAnswer(run, e.id, answer).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (r.ok) setResult(r.data)
    else setError(r.error)
  })

  const tile = 'min-h-12 rounded-control border border-line bg-surface px-4 text-lg font-medium shadow-card enabled:hover:border-brand'
  return (
    <form className="animate-rise grid gap-6" onSubmit={(ev) => { ev.preventDefault(); if (answer && !locked) check() }}>
      <div className="grid gap-2"><p className="text-ink-soft">{t(`lesson.${e.kind}`)}</p>
        <h1 ref={heading} tabIndex={-1} lang="en" className={`text-2xl outline-none sm:text-3xl ${e.kind === 'order' ? 'sr-only' : ''}`}>{e.prompt}</h1></div>

      {e.kind === 'choice' && <div role="radiogroup" aria-label={e.prompt} lang="en" className="grid gap-2.5">{options.map((o) => <Option key={o} type="radio" name={e.id} disabled={locked} checked={text === o} onChange={() => setText(o)}
        mark={!result ? undefined : o === result.answer ? 'right' : o === text ? 'wrong' : undefined}>{o}</Option>)}</div>}

      {e.kind === 'gap' && <input lang="en" aria-label={t('lesson.answer')} placeholder={t('lesson.answer')} value={text} readOnly={locked} onChange={(ev) => setText(ev.target.value)} maxLength={100} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={`${inputClass} text-lg`} />}

      {e.kind === 'order' && (
        <div className="grid gap-5" lang="en">
          <div role="group" aria-label={t('lesson.answer')} aria-live="polite" className="flex min-h-20 flex-wrap content-start gap-2 rounded-card border-2 border-dashed border-line p-3">
            {order.map((i) => <button key={i} type="button" disabled={locked} onClick={() => setOrder(order.filter((x) => x !== i))} className={`${tile} border-brand bg-brand-tint`}>{options[i]}</button>)}
          </div>
          <div className="flex flex-wrap gap-2">{options.map((o, i) => <button key={i} type="button" disabled={locked || order.includes(i)} onClick={() => setOrder([...order, i])} className={`${tile} disabled:opacity-35`}>{o}</button>)}</div>
        </div>
      )}

      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <div aria-live="polite">
        {result && (
          <div className={`animate-rise grid gap-1.5 rounded-card p-5 ${result.correct ? 'bg-right-tint' : 'bg-wrong-tint'}`}>
            <p className={`flex items-center gap-2 font-display text-lg font-semibold ${result.correct ? 'text-right' : 'text-wrong'}`}>{result.correct ? <Check aria-hidden className="size-5" /> : <X aria-hidden className="size-5" />}{t(result.correct ? 'lesson.right' : 'lesson.wrong')}</p>
            {!result.correct && <p className="font-medium">{t('lesson.correctIs', { a: result.answer })}</p>}
            <p>{result.feedback[locale]}</p>
          </div>
        )}
      </div>
      {result
        ? <button ref={next} type="button" disabled={finishing} aria-busy={finishing} onClick={onNext} className={buttonClass('primary', 'justify-self-end px-8')}>{t(last ? 'lesson.finish' : 'lesson.cont')}</button>
        : <Button type="submit" busy={pending} disabled={!answer} className="justify-self-end px-8">{t('lesson.check')}</Button>}
    </form>
  )
}
