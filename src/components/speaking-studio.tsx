'use client'
import { ArrowRight, BookOpenText, Ear, Image as ImageIcon, MessageCircleQuestion, Mic, Square, Timer, Volume2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { saveSpeaking } from '@/actions/speaking'
import type { ErrorKey } from '@/actions/result'
import { compareSpeech, countWords, speakingItems } from '@/lib/speaking'
import { slipsIn } from '@/lib/talk'
import { SPEAKING, type Accent, type Level, type SpeakingKind } from '@/lib/types'
import { useVoice } from '@/lib/use-voice'
import { Scene } from './scenes'
import { Button, Card, Notice } from './ui'

const ICON = { read: BookOpenText, repeat: Ear, question: MessageCircleQuestion, picture: ImageIcon, timed: Timer }
const LIMIT = 60 // seconds in the timed challenge

const stopwatch = () => { const start = Date.now(); return () => Math.round((Date.now() - start) / 1000) }

export function SpeakingStudio({ level, accent }: { level: Level; accent: Accent }) {
  const t = useTranslations('speaking')
  const tError = useTranslations('errors')
  const tTalk = useTranslations('talk')
  const voice = useVoice(accent)
  const [kind, setKind] = useState<SpeakingKind>('read')
  const [at, setAt] = useState(0)
  const [state, setState] = useState<'ready' | 'playing' | 'listening' | 'done'>('ready')
  const [heard, setHeard] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [left, setLeft] = useState(LIMIT)
  const [problem, setProblem] = useState<'blocked' | 'failed' | 'silent'>()
  const [error, setError] = useState<ErrorKey>()
  const turn = useRef(0) // a new item or kind makes anything still running for the old one stop

  const items = speakingItems(kind, level), item = items[at % items.length]
  const spoken = kind === 'read' || kind === 'repeat'
  const result = state === 'done' && spoken ? compareSpeech(item.text, heard) : null

  useEffect(() => {
    if (state !== 'listening' || kind !== 'timed' || left <= 0) return
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [state, kind, left])

  const reset = (k: SpeakingKind, i: number) => { turn.current++; voice.quiet(); setKind(k); setAt(i); setState('ready'); setHeard(''); setProblem(undefined); setError(undefined); setLeft(LIMIT) }
  async function play() {
    const mine = ++turn.current
    setState('playing')
    await voice.speak(item.text)
    if (mine === turn.current) setState('ready')
  }
  async function record() {
    const mine = ++turn.current
    voice.quiet(); setProblem(undefined); setError(undefined); setHeard(''); setLeft(LIMIT); setState('listening')
    const elapsed = stopwatch()
    const h = await voice.listen(kind === 'timed' ? { silence: 10_000, max: LIMIT * 1000 } : { silence: spoken ? 2500 : 4000, max: 90_000 })
    if (mine !== turn.current) return
    const words = countWords(h.text), took = Math.min(300, Math.max(1, elapsed()))
    if (!words) { setProblem(h.problem ?? 'silent'); return setState('ready') }
    setHeard(h.text); setSeconds(took); setState('done')
    const c = spoken ? compareSpeech(item.text, h.text) : null
    const r = await saveSpeaking({ kind, item: item.id, words: Math.min(words, 1000), matched: c?.matched ?? null, target: c?.words.length ?? null, seconds: took }).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (!r.ok && mine === turn.current) setError(r.error)
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div role="group" aria-label={t('pick')} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {SPEAKING.map((k) => { const Icon = ICON[k]; return (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => reset(k, 0)} className={`grid min-h-20 place-items-center gap-1 rounded-control border px-2 py-3 text-center font-medium ${kind === k ? 'border-brand bg-brand-tint text-brand-strong' : 'border-line bg-surface hover:border-brand'}`}><Icon aria-hidden className="size-5.5" />{t(`kinds.${k}`)}</button>) })}
      </div>
      {!voice.canListen && <Notice>{t('noMic')}</Notice>}
      <Card className="grid gap-5">
        <p className="text-ink-soft">{t(`how.${kind}`)}</p>
        {kind === 'picture' ? (
          <div className="grid gap-3"><Scene id={item.id} label={t(`places.${item.id as 'park'}`)} /><p><span className="text-ink-soft">{t('helpful')} </span><span lang="en">{item.help!.join(' · ')}</span></p></div>
        ) : kind === 'repeat' && state !== 'done' ? <p className="text-lg text-ink-soft">{t('hidden')}</p>
          : <p lang="en" className="font-display text-2xl font-semibold leading-snug">{kind === 'timed' && <span className="text-ink-soft">Talk about </span>}{result ? result.words.map((w, i) => <span key={i}>{i > 0 && ' '}{w.ok ? w.text : <span className="text-wrong underline decoration-wavy decoration-2 underline-offset-4">{w.text}<span className="sr-only"> ({t('notHeard')})</span></span>}</span>) : item.text}</p>}
        {kind === 'timed' && state === 'listening' && <p role="timer" className="font-display text-4xl font-bold">{left}</p>}
        {state === 'listening' && voice.interim && !spoken && <p lang="en" className="rounded-control border-2 border-dashed border-brand px-4 py-3">{voice.interim}</p>}
        {problem && <Notice tone="error">{tTalk(`problem_${problem}`)}</Notice>}
        <div role="status" className="empty:hidden">{state === 'done' && (
          <div className="grid gap-3">
            {result && <p className="text-lg font-semibold">{t('matched', { n: result.matched, total: result.words.length })}</p>}
            <p><span className="text-ink-soft">{t('heard')} </span><span lang="en">{heard}</span></p>
            {!result && <p className="font-semibold">{t('counts', { words: countWords(heard), seconds })}</p>}
            {!result && slipsIn(heard).map((s, i) => <p key={i} lang="en"><s className="text-wrong">{s.wrong}</s> → <strong className="text-(--right)">{s.right}</strong></p>)}
          </div>
        )}</div>
        {error && <Notice tone="error">{tError(error)}</Notice>}
        <div className="flex flex-wrap gap-3">
          {spoken && <Button variant="secondary" disabled={state === 'playing' || state === 'listening'} onClick={play}><Volume2 aria-hidden className="size-5" />{t('play')}</Button>}
          {state === 'listening' ? <Button onClick={voice.stop} className="bg-[#c22f4b]! hover:bg-[#a52440]!"><Square aria-hidden className="size-4 fill-current" />{t('stop')}</Button>
            : <Button disabled={!voice.canListen || state === 'playing'} onClick={record}><Mic aria-hidden className="size-5" />{t(state === 'done' ? 'again' : 'speak')}</Button>}
          <Button variant="quiet" onClick={() => reset(kind, at + 1)}>{t('next')}<ArrowRight aria-hidden className="size-4.5" /></Button>
        </div>
        <p className="text-sm text-ink-soft">{t('honest')} {t('privacy')}</p>
      </Card>
    </div>
  )
}
