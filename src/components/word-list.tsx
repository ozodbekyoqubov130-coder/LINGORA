'use client'
import { ChevronDown } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useId, useState, useTransition } from 'react'
import { addOwnWord, fileWord, removeCollection, removeWord } from '@/actions/practice'
import type { ErrorKey, Result } from '@/actions/result'
import type { Accent, SavedWord, Vocabulary } from '@/lib/types'
import { ListenButton } from './listen'
import { Button, Card, Field, inputClass, Notice } from './ui'
import { WordDetails, type NativeLang } from './word'

const PAGE = 40
const TONE: Record<SavedWord['strength'], string> = {
  new: 'bg-sunken text-ink-soft', learning: 'bg-brand-tint text-brand-strong', growing: 'bg-violet-tint text-ink', strong: 'bg-right-tint text-(--right)', known: 'bg-sunken text-ink-soft',
}

/** `due` is the next review date, or null when the word is ready now. The server formats it: some
 *  browsers have no Uzbek month names. */
type ListedWord = SavedWord & { due: string | null }

export function WordList({ words, collections, lang, accent }: { words: ListedWord[]; collections: Vocabulary['collections']; lang: NativeLang; accent: Accent }) {
  const t = useTranslations()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [shown, setShown] = useState(PAGE)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  const run = (action: () => Promise<Result<null>>, after?: () => void) => start(async () => {
    const r = await action().catch(() => ({ ok: false, error: 'generic' }) as const)
    setError(r.ok ? undefined : r.error)
    if (r.ok) after?.()
  })
  const q = query.trim().toLowerCase()
  const collection = collections.find((c) => c.id === filter)
  const list = words.filter((w) => (filter === 'all' || (filter === 'mistakes' ? w.source === 'mistake' : w.collection_id === filter))
    && (!q || [w.term, w.uz, w.ru].some((x) => x.toLowerCase().includes(q))))
  return (
    <Card className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <h2 className="text-lg">{t('words.yours', { n: words.length })}</h2>
      {words.length === 0 ? <p className="text-ink-soft">{t('words.empty')}</p> : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE) }} aria-label={t('words.search')} placeholder={t('words.search')} className={inputClass} />
            <select value={filter} onChange={(e) => { setFilter(e.target.value); setShown(PAGE); setConfirming(false) }} aria-label={t('words.collection')} className={inputClass}>
              <option value="all">{t('words.all')}</option><option value="mistakes">{t('words.fromMistakes')}</option>
              {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          {collection && (
            <div className="flex flex-wrap items-center gap-3">
              {confirming ? <><p>{t('words.deleteCollectionLead')}</p>
                <Button variant="secondary" busy={pending} onClick={() => run(() => removeCollection(collection.id), () => { setFilter('all'); setConfirming(false) })}>{t('words.deleteYes')}</Button>
                <Button variant="quiet" onClick={() => setConfirming(false)}>{t('words.keep')}</Button></>
                : <Button variant="quiet" onClick={() => setConfirming(true)}>{t('words.deleteCollection')}</Button>}
            </div>
          )}
          {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
          {list.length === 0 && <p role="status" className="text-ink-soft">{t('words.noMatch')}</p>}
          <ul className="divide-y divide-line">{list.slice(0, shown).map((w) => (
            <li key={w.id}><Row word={w} collections={collections} lang={lang} accent={accent} busy={pending}
              onFile={(c) => run(() => fileWord(w.id, c))} onRemove={() => run(() => removeWord(w.id))} /></li>
          ))}</ul>
          {list.length > shown && <Button variant="secondary" onClick={() => setShown(shown + PAGE)} className="justify-self-start">{t('words.showMore')}</Button>}
        </>
      )}
    </Card>
  )
}

function Row({ word: w, collections, lang, accent, busy, onFile, onRemove }: { word: ListedWord; collections: Vocabulary['collections']; lang: NativeLang; accent: Accent; busy: boolean; onFile: (id: string | null) => void; onRemove: () => void }) {
  const t = useTranslations('words')
  const id = useId()
  return (
    <details className="group py-1">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-control py-1.5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 grow"><span lang="en" className="font-display text-lg font-semibold">{w.term}</span>{lang && <span lang={lang} className="block text-ink-soft sm:ml-3 sm:inline">{w[lang]}</span>}</span>
        <span className={`shrink-0 rounded-full px-3 py-0.5 text-sm font-medium ${TONE[w.strength]}`}>{t(`strength_${w.strength}`)}</span>
        <ChevronDown aria-hidden className="size-5 shrink-0 text-ink-soft transition-transform group-open:rotate-180" />
      </summary>
      <div className="grid gap-4 pb-4 pt-2">
        <div className="flex items-center gap-3"><ListenButton text={w.term} accent={accent} />
          <p className="text-ink-soft">{w.strength === 'known' ? t('knownNote') : w.due ? t('dueOn', { date: w.due }) : t('dueNow')}{w.source === 'mistake' && ` · ${t('fromMistakes')}`}</p></div>
        <WordDetails word={w} accent={accent} />
        <div className="flex flex-wrap items-end gap-3">
          {collections.length > 0 && (
            <div className="grid gap-1.5"><label htmlFor={id} className="text-sm text-ink-soft">{t('collection')}</label>
              <select id={id} value={w.collection_id ?? ''} disabled={busy} onChange={(e) => onFile(e.target.value || null)} className={inputClass}>
                <option value="">{t('noCollection')}</option>{collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>
          )}
          <Button variant="quiet" disabled={busy} onClick={onRemove}>{t('remove')}</Button>
        </div>
      </div>
    </details>
  )
}

export function OwnWordForm({ collections }: { collections: Vocabulary['collections'] }) {
  const t = useTranslations()
  const [state, setState] = useState<{ error?: ErrorKey; saved?: string }>({})
  const [pending, start] = useTransition()
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const get = (k: string) => String(new FormData(form).get(k) ?? '')
    const word = { term: get('term'), translation: get('translation'), example: get('example'), collection: get('collection') }
    start(async () => {
      const r = await addOwnWord(word).catch(() => ({ ok: false, error: 'generic' }) as const)
      setState(r.ok ? { saved: word.term } : { error: r.error })
      if (!r.ok) return
      for (const k of ['term', 'translation', 'example']) (form.elements.namedItem(k) as HTMLInputElement).value = ''
      ;(form.elements.namedItem('term') as HTMLInputElement).focus()
    })
  }
  return (
    <Card>
      <form onSubmit={submit} className="grid gap-4">
        <h2 className="text-lg">{t('words.ownTitle')}</h2>
        <Field id="own-term" label={t('words.ownTerm')}><input id="own-term" name="term" lang="en" required maxLength={80} autoComplete="off" autoCapitalize="none" className={inputClass} /></Field>
        <Field id="own-translation" label={t('words.ownTranslation')}><input id="own-translation" name="translation" required maxLength={160} autoComplete="off" className={inputClass} /></Field>
        <Field id="own-example" label={`${t('words.ownExample')} (${t('common.optional')})`}><input id="own-example" name="example" lang="en" maxLength={300} autoComplete="off" className={inputClass} /></Field>
        <Field id="own-collection" label={t('words.collection')} hint={t('words.collectionHint')}><input id="own-collection" name="collection" list="own-collections" required maxLength={60} defaultValue={collections[0]?.name ?? t('words.defaultCollection')} aria-describedby="own-collection-note" className={inputClass} /></Field>
        <datalist id="own-collections">{collections.map((c) => <option key={c.id} value={c.name} />)}</datalist>
        {state.error && <Notice tone="error">{t(`errors.${state.error}`)}</Notice>}
        {state.saved && <Notice tone="success">{t('words.ownSaved', { word: state.saved })}</Notice>}
        <Button type="submit" variant="secondary" busy={pending} className="justify-self-start">{t('words.ownAdd')}</Button>
      </form>
    </Card>
  )
}
