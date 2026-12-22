'use client'
import { useTranslations } from 'next-intl'
import type { Accent, Word } from '@/lib/types'
import { ListenButton } from './listen'

export type NativeLang = 'uz' | 'ru' | null
const plain = (s: string) => s.replace(/[[\]]/g, '')

function Example({ text }: { text: string }) {
  const m = text.match(/^(.*?)\[(.+?)\](.*)$/)
  return m ? <>{m[1]}<strong>{m[2]}</strong>{m[3]}</> : <>{text}</>
}

/** Everything known about a word below its headword. */
export function WordDetails({ word: w, accent }: { word: Word; accent: Accent }) {
  const t = useTranslations('words')
  const lists = [['synonyms', w.synonyms], ['antonyms', w.antonyms], ['family', w.family], ['collocations', w.collocations]] as const
  return (
    <div className="grid gap-4">
      {w.definition && <p lang="en">{w.definition}</p>}
      {w.example && (
        <div className="flex items-center justify-between gap-3 rounded-control bg-brand-tint px-4 py-3">
          <p lang="en"><Example text={w.example} /></p><ListenButton text={plain(w.example)} accent={accent} />
        </div>
      )}
      {lists.some(([, l]) => l.length) && (
        <dl className="grid gap-3 sm:grid-cols-2">
          {lists.map(([key, l]) => l.length > 0 && <div key={key}><dt className="text-sm text-ink-soft">{t(key)}</dt><dd lang="en" className="font-medium">{l.join(', ')}</dd></div>)}
        </dl>
      )}
    </div>
  )
}
