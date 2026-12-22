'use client'
import { Check, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Mosaic } from './mosaic'
import { Button } from './ui'

const QUESTIONS = [
  { q: 'She ___ in Samarkand.', o: ['live', 'lives', 'living'], a: 1 },
  { q: 'I have ___ been to London.', o: ['ever', 'yet', 'never'], a: 2 },
  { q: 'If I ___ you, I would say yes.', o: ['were', 'am', 'will be'], a: 0 },
]

/** The hero is a small, real exercise: each correct answer lights a third of the mosaic. */
export function TryIt() {
  const t = useTranslations()
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const q = QUESTIONS[index]

  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-night text-white shadow-[0_30px_60px_-30px_rgb(11_20_64/0.7)]">
      <Mosaic cols={9} rows={3} lit={score * 9} order={ORDER} className="block w-full text-[#8fa6ff]" />
      <div className="grid min-h-72 content-start gap-4 p-5 sm:p-7">
        {q ? (
          <>
            <div className="flex flex-wrap justify-between gap-x-4 text-[#b9c4f2]"><span className="font-semibold text-white">{t('landing.tryTitle')}</span><span>{t('landing.tryProgress', { n: index + 1, total: 3 })}</span></div>
            <p lang="en" className="font-display text-2xl font-semibold">{q.q}</p>
            <div className="grid grid-cols-3 gap-2" lang="en">
              {q.o.map((o, i) => {
                const state = picked === null ? '' : i === q.a ? 'border-[#4fd6a8] bg-[#0f4a43]' : i === picked ? 'border-[#ff8a9d] bg-[#4d1d35]' : 'opacity-60'
                return (
                  <button key={o} type="button" disabled={picked !== null} onClick={() => { setPicked(i); if (i === q.a) setScore(score + 1) }}
                    className={`flex min-h-13 items-center justify-center gap-1.5 rounded-control border border-[#4a5aa8] px-2 font-semibold transition-colors enabled:hover:border-white enabled:hover:bg-night-2 ${state}`}>
                    {picked !== null && i === q.a && <Check aria-hidden className="size-4 shrink-0" />}{picked === i && i !== q.a && <X aria-hidden className="size-4 shrink-0" />}{o}
                  </button>
                )
              })}
            </div>
            <div aria-live="polite" className="flex min-h-12 items-center justify-between gap-3">
              {picked !== null && <><span className="font-semibold">{picked === q.a ? t('lesson.right') : t('lesson.correctIs', { a: q.o[q.a] })}</span>
                <Button variant="light" onClick={() => { setPicked(null); setIndex(index + 1) }}>{t('common.next')}</Button></>}
            </div>
          </>
        ) : (
          <div className="animate-rise grid justify-items-start gap-4">
            <p className="font-display text-2xl font-semibold">{t('landing.tryDone', { n: score })}</p>
            <Button variant="light" onClick={() => { setIndex(0); setScore(0) }}>{t('landing.tryAgain')}</Button>
          </div>
        )}
      </div>
    </div>
  )
}
// Lights outwards from the centre column.
const ORDER = [4, 3, 5, 2, 6, 1, 7, 0, 8].flatMap((c) => [c + 9, c, c + 18])
