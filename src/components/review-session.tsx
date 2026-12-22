'use client'
import { Check, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState, useTransition } from 'react'
import { answerReview, fetchReviewQueue } from '@/actions/practice'
import type { ErrorKey } from '@/actions/result'
import { Link } from '@/i18n/navigation'
import type { Accent, ReviewCard, ReviewResult } from '@/lib/types'
import { FocusHeader } from './focus-header'
import { ListenButton } from './listen'
import { Button, buttonClass, Card, inputClass, Notice, Option } from './ui'
import { WordDetails, type NativeLang } from './word'

export function ReviewSession({ initial, lang, accent }: { initial: ReviewCard[]; lang: NativeLang; accent: Accent }) {
  const t = useTranslations()
  const [queue, setQueue] = useState(initial)
  const [index, setIndex] = useState(0)
  const [round, setRound] = useState(0)
  const [tally, setTally] = useState({ first: 0, right: 0, xp: 0, seen: [] as string[] })
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  const card = queue[index]

  const next = () => start(async () => {
    setError(undefined)
    if (index < queue.length - 1) return setIndex(index + 1)
    const r = await fetchReviewQueue().catch(() => ({ ok: false, error: 'generic' }) as const)
    if (!r.ok) return setError(r.error)
    setQueue(r.data); setIndex(0); setRound(round + 1)
  })
  // The score counts the first try at each word, so repeating a missed one does not improve it.
  const record = (id: string, r: ReviewResult) => setTally((s) => s.seen.includes(id) ? { ...s, xp: s.xp + r.xp }
    : { first: s.first + 1, right: s.right + (r.correct ? 1 : 0), xp: s.xp + r.xp, seen: [...s.seen, id] })

  if (!card) {
    return (
      <>
        <FocusHeader href="/words" exit={t('words.exit')} total={0} />
        <div className="animate-rise grid gap-6" role="status">
          <h1 className="text-3xl sm:text-4xl">{t(tally.first ? 'words.reviewDone' : 'words.nothingDue')}</h1>
          <p className="text-lg text-ink-soft">{tally.first ? t('words.reviewScore', { n: tally.right, total: tally.first }) : t('words.nothingDueLead')}</p>
          {tally.xp > 0 && <span className="justify-self-start rounded-full bg-gold-tint px-4 py-1.5 font-display text-lg font-bold text-gold-ink">+{t('common.xp', { n: tally.xp })}</span>}
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard" className={buttonClass()}>{t('lesson.toDashboard')}</Link>
            <Link href="/words" className={buttonClass('secondary')}>{t('words.toWords')}</Link>
          </div>
        </div>
      </>
    )
  }
  return (
    <>
      <FocusHeader href="/words" exit={t('words.exit')} step={index} total={queue.length} />
      <Question key={`${round}-${index}`} card={card} lang={lang} accent={accent} busy={pending} onResult={record} onNext={next} />
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
    </>
  )
}

function Question({ card, lang, accent, busy, onResult, onNext }: { card: ReviewCard; lang: NativeLang; accent: Accent; busy: boolean; onResult: (id: string, r: ReviewResult) => void; onNext: () => void }) {
  const t = useTranslations()
  const [text, setText] = useState('')
  const [result, setResult] = useState<ReviewResult>()
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  const shown = useRef(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  useEffect(() => { shown.current = performance.now(); heading.current?.focus() }, [])
  useEffect(() => { if (result) next.current?.focus() }, [result])
  const locked = !!result || pending

  const answer = (value: string) => {
    const ms = performance.now() - shown.current
    start(async () => {
      setError(undefined)
      const r = await answerReview(card.card_id, value, ms).catch(() => ({ ok: false, error: 'generic' }) as const)
      if (!r.ok) return setError(r.error)
      setResult(r.data)
      onResult(card.card_id, r.data)
    })
  }
  // The right option is known only after the answer, from the word that comes back.
  const isRight = (o: { en: string }) => o.en === result?.word.definition
  return (
    <form className="animate-rise grid gap-6" onSubmit={(e) => { e.preventDefault(); if (text.trim() && !locked) answer(text.trim()) }}>
      {card.mode === 'choice' ? (
        <>
          <div className="grid gap-2">
            <p className="text-ink-soft">{t('words.pickMeaning')}</p>
            <div className="flex items-center gap-3"><h1 ref={heading} tabIndex={-1} lang="en" className="text-4xl outline-none">{card.term}</h1><ListenButton text={card.term} accent={accent} /></div>
          </div>
          <div role="radiogroup" aria-label={card.term} className="grid gap-2.5">{card.options.map((o) => (
            <Option key={o.id} type="radio" name={card.card_id} disabled={locked} checked={text === o.id} onChange={() => setText(o.id)}
              mark={!result ? undefined : isRight(o) ? 'right' : o.id === text ? 'wrong' : undefined}><span lang={lang ?? 'en'}>{lang ? o[lang] : o.en}</span></Option>
          ))}</div>
        </>
      ) : (
        <>
          <div className="grid gap-2">
            <p className="text-ink-soft">{t('words.typeWord')}</p>
            <h1 ref={heading} tabIndex={-1} lang={lang ?? 'en'} className="text-3xl outline-none">{lang ? card[lang] : (card.en ?? card.uz)}</h1>
            {lang && card.en && <p lang="en" className="text-lg text-ink-soft">{card.en}</p>}
          </div>
          {card.cloze && <p lang="en" className="rounded-control bg-brand-tint px-4 py-3 text-lg">{card.cloze}</p>}
          <input lang="en" aria-label={t('lesson.answer')} placeholder={t('words.startsWith', { c: card.hint })} value={text} readOnly={locked} onChange={(e) => setText(e.target.value)} maxLength={100}
            autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={`${inputClass} text-lg`} />
        </>
      )}
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <div aria-live="polite">
        {result && (
          <div className="animate-rise grid gap-4">
            <div className={`grid gap-1 rounded-card p-5 ${result.correct ? 'bg-right-tint' : 'bg-wrong-tint'}`}>
              <p className={`flex items-center gap-2 font-display text-lg font-semibold ${result.correct ? 'text-(--right)' : 'text-wrong'}`}>{result.correct ? <Check aria-hidden className="size-5" /> : <X aria-hidden className="size-5" />}{t(result.correct ? 'lesson.right' : 'words.missed')}</p>
              <p><strong lang="en">{result.word.term}</strong>{lang && <> · <span lang={lang}>{result.word[lang]}</span></>}</p>
              <p>{result.correct ? t('words.nextIn', { n: result.next_days }) : t('words.again')}</p>
            </div>
            {(result.word.example || result.word.definition) && <Card><WordDetails word={result.word} accent={accent} /></Card>}
          </div>
        )}
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        {result
          ? <button ref={next} type="button" disabled={busy} aria-busy={busy} onClick={onNext} className={buttonClass('primary', 'px-8')}>{t('lesson.cont')}</button>
          : <><Button variant="quiet" disabled={pending} onClick={() => answer('')}>{t('words.forgot')}</Button><Button type="submit" busy={pending} disabled={!text.trim()} className="px-8">{t('lesson.check')}</Button></>}
      </div>
    </form>
  )
}
