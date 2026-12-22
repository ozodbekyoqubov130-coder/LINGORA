'use client'
import { Check, Plus, Sparkles, Trash2, X } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { acceptAi, deleteWork, withdrawAi } from '@/actions/ai'
import { addOwnWord } from '@/actions/practice'
import type { ErrorKey } from '@/actions/result'
import { sameAnswer } from '@/ai/text'
import { Link, useRouter } from '@/i18n/navigation'
import type { Recurring } from '@/lib/types'
import { Button, Card, inputClass, Notice, Option } from './ui'

/** Asked once, before anything a learner writes leaves for the AI provider. */
export function AiConsent({ provider }: { provider: string }) {
  const t = useTranslations()
  const [error, setError] = useState<ErrorKey>()
  const [adult, setAdult] = useState(false)
  const [pending, start] = useTransition()
  return (
    <Card className="grid gap-4 border-2 border-brand">
      <h2 className="text-xl">{t('ai.consentTitle')}</h2>
      <ul className="grid list-disc gap-1.5 pl-5">{(['consent1', 'consent2', 'consent3', 'consent4'] as const).map((k) => <li key={k}>{t(`ai.${k}`, { provider })}</li>)}</ul>
      <Option type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)}>{t('ai.adult')}</Option>
      <p className="text-ink-soft">{t('ai.adultElse')}</p>
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <Button busy={pending} disabled={!adult} onClick={() => start(async () => { const r = await acceptAi(adult).catch(() => ({ ok: false, error: 'generic' }) as const); if (!r.ok) setError(r.error) })} className="justify-self-start px-7">{t('ai.agree')}</Button>
    </Card>
  )
}

export function WithdrawAi() {
  const t = useTranslations()
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  return (
    <div className="grid gap-3">
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <Button variant="secondary" busy={pending} className="justify-self-start" onClick={() => start(async () => { const r = await withdrawAi().catch(() => ({ ok: false, error: 'generic' }) as const); if (!r.ok) setError(r.error) })}>{t('ai.withdraw')}</Button>
    </div>
  )
}

export function AiNote({ children }: { children?: React.ReactNode }) {
  const t = useTranslations('ai')
  return <p className="flex items-start gap-2 text-sm text-ink-soft"><Sparkles aria-hidden className="mt-0.5 size-4 shrink-0" /><span>{t('note')} {children}</span></p>
}

export function RecurringTopics({ items }: { items: Recurring }) {
  const t = useTranslations()
  if (!items.length) return null
  return (
    <Card className="grid gap-3">
      <h2 className="text-lg">{t('ai.recurring')}</h2>
      <ul className="grid gap-1">{items.map((r) => (
        <li key={r.topic}><Link href={`/grammar/${r.topic}`} className="font-medium text-brand-strong underline underline-offset-4">{t(`topics.${r.topic}` as 'topics.to_be')}</Link> <span className="text-ink-soft">({t('ai.times', { n: r.times })})</span></li>
      ))}</ul>
      <p className="text-ink-soft">{t('ai.recurringLead')}</p>
    </Card>
  )
}

export type GapItem = { prompt: string; answers: string[]; why: string }
/** Follow-up sentences made from the learner's own mistakes. Checked on the page; they give no XP. */
export function GapExercises({ items }: { items: GapItem[] }) {
  const t = useTranslations()
  if (!items.length) return null
  return <Card className="grid gap-4"><h2 className="text-lg">{t('ai.exercises')}</h2><ol className="divide-y divide-line">{items.map((e, i) => <Gap key={i} item={e} n={i + 1} />)}</ol></Card>
}
function Gap({ item, n }: { item: GapItem; n: number }) {
  const t = useTranslations()
  const [value, setValue] = useState('')
  const [checked, setChecked] = useState<boolean>()
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (value.trim()) setChecked(item.answers.some((a) => sameAnswer(a, value))) }}>
        <label htmlFor={`gap-${n}`} lang="en" className="text-lg font-medium">{item.prompt}</label>
        <div className="flex gap-3">
          <input id={`gap-${n}`} lang="en" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={120} value={value} readOnly={checked !== undefined} placeholder={t('ai.gap')} onChange={(e) => setValue(e.target.value)} className={inputClass} />
          {checked === undefined && <Button type="submit" variant="secondary" disabled={!value.trim()}>{t('ai.check')}</Button>}
        </div>
        <div role="status">{checked !== undefined && (
          <div className={`grid gap-1 rounded-control px-4 py-3 ${checked ? 'bg-right-tint' : 'bg-wrong-tint'}`}>
            <p className={`flex items-center gap-2 font-semibold ${checked ? 'text-(--right)' : 'text-wrong'}`}>{checked ? <Check aria-hidden className="size-5" /> : <X aria-hidden className="size-5" />}{t(checked ? 'lesson.right' : 'lesson.wrong')}</p>
            {!checked && <p lang="en" className="font-semibold">{item.answers.join(' / ')}</p>}<p>{item.why}</p>
          </div>)}</div>
      </form>
    </li>
  )
}

/** Puts a suggested word into the learner's own reviews. */
export function SaveWord({ term, meaning, example }: { term: string; meaning: string; example: string }) {
  const t = useTranslations()
  const [state, setState] = useState<'saved' | ErrorKey>()
  const [pending, start] = useTransition()
  if (state === 'saved') return <p role="status" className="flex items-center gap-1.5 font-medium text-(--right)"><Check aria-hidden className="size-4.5" />{t('ai.wordSaved')}</p>
  return (
    <div>
      <Button variant="secondary" busy={pending} aria-label={`${t('ai.saveWord')}: ${term}`} onClick={() => start(async () => {
        const r = await addOwnWord({ collection: t('ai.collection'), term: term.slice(0, 80), translation: meaning.slice(0, 160), example: example.slice(0, 300) }).catch(() => ({ ok: false, error: 'generic' }) as const)
        setState(r.ok ? 'saved' : r.error)
      })}>{!pending && <Plus aria-hidden className="size-4.5" />}{t('ai.saveWord')}</Button>
      {state && <p role="alert" className="mt-1 text-sm text-wrong">{t(`errors.${state}`)}</p>}
    </div>
  )
}

export function DeleteWork({ table, id, back }: { table: 'conversations' | 'writings'; id: string; back: string }) {
  const t = useTranslations()
  const router = useRouter()
  const [ask, setAsk] = useState(false)
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  if (!ask) return <Button variant="quiet" className="-ml-5 justify-self-start" onClick={() => setAsk(true)}><Trash2 aria-hidden className="size-4.5" />{t('ai.delete')}</Button>
  return (
    <div className="grid gap-3" role="group" aria-label={t('ai.delete')}>
      <p>{t('ai.deleteLead')}</p>
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" busy={pending} onClick={() => start(async () => { const r = await deleteWork(table, id).catch(() => ({ ok: false, error: 'generic' }) as const); if (r.ok) router.replace(back); else setError(r.error) })}>{t('ai.deleteYes')}</Button>
        <Button variant="quiet" autoFocus onClick={() => setAsk(false)}>{t('words.keep')}</Button>
      </div>
    </div>
  )
}
export const useLang = () => useLocale() as 'en' | 'uz' | 'ru'
