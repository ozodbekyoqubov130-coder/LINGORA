'use client'
import { Check, X } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState, useTransition } from 'react'
import type { ErrorKey, Result } from '@/actions/result'
import type { AnswerResult, Exercise } from '@/lib/types'
import { Button, buttonClass, inputClass, Notice, Option } from './ui'

type Props = {
  exercise: Exercise; last: boolean; finishing: boolean; onNext: () => void
  /** A check answers `{ recorded: true }`: no feedback is shown and the next question follows. */
  submit: (answer: string) => Promise<Result<AnswerResult | { recorded: true }>>
}

export function ExerciseCard({ exercise: e, submit, last, finishing, onNext }: Props) {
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
    const r = await submit(answer).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (!r.ok) setError(r.error)
    else if ('recorded' in r.data) onNext()
    else setResult(r.data)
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
            <p className={`flex items-center gap-2 font-display text-lg font-semibold ${result.correct ? 'text-(--right)' : 'text-wrong'}`}>{result.correct ? <Check aria-hidden className="size-5" /> : <X aria-hidden className="size-5" />}{t(result.correct ? 'lesson.right' : 'lesson.wrong')}</p>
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
