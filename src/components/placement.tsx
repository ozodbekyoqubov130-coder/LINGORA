'use client'
import { Volume2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRef, useState, useTransition } from 'react'
import { answerPlacement, startPlacement } from '@/actions/learning'
import type { ErrorKey, Result } from '@/actions/result'
import { Link, useRouter } from '@/i18n/navigation'
import type { Accent, PlacementState } from '@/lib/types'
import { useSpeech } from '@/lib/use-speech'
import { Star } from './mosaic'
import { Bar, Button, buttonClass, Notice, Option } from './ui'

export function Placement({ accent, resuming }: { accent: Accent; resuming: boolean }) {
  const t = useTranslations()
  const router = useRouter()
  const speech = useSpeech(accent)
  const [audio, setAudio] = useState(true)
  const [state, setState] = useState<Extract<PlacementState, { done: false }>>()
  const [choice, setChoice] = useState<number | null>(null)
  const [played, setPlayed] = useState(false)
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  const heading = useRef<HTMLHeadingElement>(null)

  const run = (call: () => Promise<Result<PlacementState>>) => start(async () => {
    setError(undefined)
    const r = await call().catch(() => ({ ok: false, error: 'generic' }) as const)
    if (!r.ok) return setError(r.error)
    if (r.data.done) return router.replace('/placement/result')
    setState(r.data); setChoice(null); setPlayed(false)
    requestAnimationFrame(() => heading.current?.focus())
  })

  if (!state) return (
    <div className="grid gap-6">
      <h1 className="text-3xl sm:text-4xl">{t('placement.title')}</h1>
      <p className="text-lg text-ink-soft">{t('placement.lead')}</p>
      <ul className="grid gap-3">{([1, 2, 3] as const).map((n) => <li key={n} className="flex gap-3"><Star className="mt-1 size-4 text-brand" />{t(`placement.rule${n}`)}</li>)}</ul>
      {!resuming && <Option type="checkbox" disabled={!speech.available} checked={audio && speech.available} onChange={(e) => setAudio(e.target.checked)} hint={t(speech.available ? 'placement.audioHint' : 'placement.noVoice')}>{t('placement.audio')}</Option>}
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button busy={pending} onClick={() => run(() => startPlacement(audio && speech.available))}>{t(resuming ? 'placement.resume' : 'placement.start')}</Button>
        <Link href="/dashboard" className={buttonClass('quiet')}>{t('placement.later')}</Link>
      </div>
    </div>
  )

  const { item } = state
  const answer = (c: number | null) => run(() => answerPlacement(state.assessment_id, item.id, c))
  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <p className="flex justify-between gap-4 text-ink-soft"><span>{t('placement.progress', { n: state.number, max: state.max })}</span><span>{t(`skills.${item.skill}`)}</span></p>
        <Bar value={(state.number - 1) / state.max} label={t('placement.progress', { n: state.number, max: state.max })} />
      </div>
      <div key={item.id} className="animate-rise grid gap-6">
        {item.passage && <p lang="en" className="rounded-card border border-line bg-surface p-5 text-lg leading-relaxed">{item.passage}</p>}
        {item.audio_text && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button variant="secondary" disabled={speech.speaking} onClick={() => { setPlayed(true); speech.speak(item.audio_text!) }}>
              <Volume2 aria-hidden className="size-5" />{t(speech.speaking ? 'placement.playing' : played ? 'placement.playAgain' : 'placement.play')}
            </Button>
            <span className="text-sm text-ink-soft">{t('placement.synthetic')}</span>
          </div>
        )}
        <h1 ref={heading} tabIndex={-1} lang="en" className="text-2xl outline-none">{item.prompt}</h1>
        <div role="radiogroup" aria-label={item.prompt} lang="en" className="grid gap-2.5">
          {item.options.map((o, i) => <Option key={i} type="radio" name={item.id} checked={choice === i} disabled={pending} onChange={() => setChoice(i)}>{o}</Option>)}
        </div>
      </div>
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="quiet" disabled={pending} onClick={() => answer(null)}>{t('placement.dontKnow')}</Button>
        <Button busy={pending} disabled={choice === null} onClick={() => answer(choice)}>{t('placement.confirm')}</Button>
      </div>
    </div>
  )
}
