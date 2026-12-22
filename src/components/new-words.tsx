'use client'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState, useTransition } from 'react'
import { addWord, fetchNewWords } from '@/actions/practice'
import type { ErrorKey } from '@/actions/result'
import { Link } from '@/i18n/navigation'
import type { Accent, NewWord } from '@/lib/types'
import { FocusHeader } from './focus-header'
import { ListenButton } from './listen'
import { Button, buttonClass, Card, Notice } from './ui'
import { WordDetails, type NativeLang } from './word'

export function NewWords({ initial, topic, lang, accent, limitReached }: { initial: NewWord[]; topic: string | null; lang: NativeLang; accent: Accent; limitReached: boolean }) {
  const t = useTranslations()
  const [words, setWords] = useState(initial)
  const [index, setIndex] = useState(0)
  const [added, setAdded] = useState(0)
  const [full, setFull] = useState(limitReached)
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [index, words])
  const w = words[index]

  const choose = (known: boolean) => start(async () => {
    setError(undefined)
    const r = await addWord(w.id, known).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (!r.ok) { if (r.error === 'wordLimit') { setFull(true); setIndex(words.length) } else setError(r.error); return }
    if (!known) setAdded(added + 1)
    if (index < words.length - 1) return setIndex(index + 1)
    // The batch is finished: load the next one, or stop at today's limit.
    const more = await fetchNewWords(topic).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (more.ok && more.data.length) { setWords(more.data); setIndex(0) } else { setFull(true); setIndex(words.length) }
  })

  if (!w) {
    return (
      <>
        <FocusHeader href="/words" exit={t('words.exit')} total={0} />
        <div className="animate-rise grid gap-6" role="status">
          <h1 ref={heading} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">{added ? t('words.addedTitle', { n: added }) : t(full ? 'words.limitTitle' : 'words.noneTitle')}</h1>
          <p className="text-lg text-ink-soft">{t(added ? 'words.addedLead' : full ? 'words.limitLead' : 'words.noneLead')}</p>
          <div className="flex flex-wrap gap-3">
            {added > 0 && <Link href="/words/review" className={buttonClass()}>{t('words.reviewNow')}</Link>}
            <Link href="/words" className={buttonClass('secondary')}>{t('words.toWords')}</Link>
          </div>
        </div>
      </>
    )
  }
  return (
    <>
      <FocusHeader href="/words" exit={t('words.exit')} step={index} total={words.length} />
      <div key={w.id} className="animate-rise grid gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="grid gap-1.5">
            <p className="text-ink-soft">{w.level} · {t(`wordKinds.${w.kind}` as 'wordKinds.noun')}</p>
            <h1 ref={heading} tabIndex={-1} lang="en" className="text-4xl outline-none sm:text-5xl">{w.term}</h1>
            {lang && <p lang={lang} className="font-display text-xl font-semibold text-brand-strong">{w[lang]}</p>}
          </div>
          <ListenButton text={w.term} accent={accent} />
        </div>
        <Card><WordDetails word={w} accent={accent} /></Card>
        {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
        <div className="flex flex-wrap gap-3">
          <Button busy={pending} onClick={() => choose(false)} className="px-8">{t('words.learnIt')}</Button>
          <Button variant="secondary" disabled={pending} onClick={() => choose(true)}>{t('words.knowIt')}</Button>
        </div>
      </div>
    </>
  )
}
