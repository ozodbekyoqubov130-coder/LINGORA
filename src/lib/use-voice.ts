'use client'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Feeling, UzLine } from './talk'
import type { Accent } from './types'

// The Web Speech API is not in TypeScript's DOM library yet.
type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence?: number }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void; stop(): void; abort(): void
}
type SpeechWindow = { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }

const LANG: Record<Accent, string> = { us: 'en-US', gb: 'en-GB' }
const recogniser = () => {
  const w = window as unknown as SpeechWindow
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}
const never = () => () => {}

export type Heard = { text: string; unclear?: boolean; problem?: 'blocked' | 'failed' }

// Browser voices have no emotions, but speed and pitch carry a lot of them.
const TONE: Record<Feeling, { rate: number; pitch: number }> = {
  calm: { rate: 1, pitch: 1 }, happy: { rate: 1.1, pitch: 1.2 }, sad: { rate: 0.82, pitch: 0.8 }, angry: { rate: 1.18, pitch: 0.65 }, crazy: { rate: 1.3, pitch: 1.45 },
}

function chooseVoice(accent: Accent) {
  const score = (v: SpeechSynthesisVoice) => {
    const lang = v.lang.replace('_', '-')
    if (!lang.startsWith('en')) return -1
    return (lang === LANG[accent] ? 4 : 0) + (/\b(male|guy|andrew|brian|christopher|eric|ryan|daniel|david|mark|alex|aaron|arthur|james|george)\b/i.test(v.name) ? 3 : 0) + (/natural|online|google|enhanced|premium/i.test(v.name) ? 1 : 0)
  }
  const best = speechSynthesis.getVoices().map((v) => [score(v), v] as const).filter(([s]) => s >= 0).sort((a, b) => b[0] - a[0])[0]
  return best?.[1] ?? null
}

/** An Uzbek voice if there is one, otherwise a Russian one reading a Russian spelling. */
function uzbekVoice(line: UzLine) {
  const find = (lang: string) => speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)).sort((a, b) => +/dmitr|pavel|sardor|male\b/i.test(b.name) - +/dmitr|pavel|sardor|male\b/i.test(a.name))[0]
  const uz = find('uz'), ru = find('ru')
  return uz ? { voice: uz, text: line.uz } : ru ? { voice: ru, text: line.ru } : null
}

/** Free two-way speech: the browser's own voice and its own recognition. */
export function useVoice(accent: Accent) {
  const canListen = useSyncExternalStore(never, () => !!recogniser(), () => true)
  const [line, setLine] = useState('')       // the sentence being spoken, for the mouth
  const [interim, setInterim] = useState('') // what has been heard so far
  const rec = useRef<Recognition | null>(null)
  const spoken = useRef(0)
  const utterance = useRef<SpeechSynthesisUtterance | null>(null) // Chrome drops the end event if this is collected

  const quiet = useCallback(() => {
    spoken.current++
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    rec.current?.abort()
    setLine('')
  }, [])
  useEffect(() => quiet, [quiet])

  const speak = useCallback(async (words: string | UzLine, feeling: Feeling = 'calm') => {
    const mine = ++spoken.current
    const canSpeak = 'speechSynthesis' in window
    const uz = typeof words === 'string' || !canSpeak ? null : uzbekVoice(words)
    const text = typeof words === 'string' ? words : (uz?.text ?? words.uz)
    const voice = typeof words === 'string' ? (canSpeak ? chooseVoice(accent) : null) : (uz?.voice ?? null)
    const tone = TONE[feeling]
    if (voice) speechSynthesis.cancel()
    // One sentence at a time: some browsers cut long passages off.
    for (const sentence of text.match(/[^.!?]+[.!?]*\s*/g) ?? [text]) {
      if (mine !== spoken.current) return
      setLine(sentence)
      const expected = 500 + sentence.length * 75
      await new Promise<void>((done) => {
        if (!voice) return void setTimeout(done, expected)
        const u = utterance.current = new SpeechSynthesisUtterance(sentence)
        u.voice = voice
        u.lang = voice.lang
        // A little variation per sentence, so it does not sound like a machine.
        u.rate = tone.rate * (0.97 + Math.random() * 0.06)
        u.pitch = Math.min(2, tone.pitch * (/[!?]\s*$/.test(sentence) ? 1.08 : 1))
        const guard = setTimeout(done, expected * 2.5 + 2000) // the end event does not always arrive
        u.onend = u.onerror = () => { clearTimeout(guard); done() }
        speechSynthesis.speak(u)
      })
    }
    if (mine === spoken.current) setLine('')
  }, [accent])

  /** Resolves after `silence` ms without a new word, after `max` ms, or on `stop`. */
  const listen = useCallback(({ silence, max }: { silence: number; max: number }) => new Promise<Heard>((resolve) => {
    const Recogniser = recogniser()
    if (!Recogniser) return resolve({ text: '', problem: 'failed' })
    rec.current?.abort()
    setInterim('')
    const r = rec.current = new Recogniser()
    let text = '', sure = 0, problem: Heard['problem'], settled = false, timer: ReturnType<typeof setTimeout> | undefined
    const settle = () => {
      if (settled) return
      settled = true
      clearTimeout(timer); clearTimeout(limit)
      if (rec.current === r) { rec.current = null; setInterim('') }
      resolve({ text: text.trim(), problem, unclear: sure > 0 && sure < 0.4 }) // 0 means the browser does not say
    }
    const limit = setTimeout(() => r.stop(), max)
    r.lang = LANG[accent]
    r.interimResults = true
    r.continuous = !/android/i.test(navigator.userAgent) // Android repeats words in continuous mode
    r.onresult = (e) => {
      text = Array.from(e.results, (x) => x[0].transcript.trim()).join(' ')
      sure = Math.max(0, ...Array.from(e.results, (x) => x[0].confidence ?? 0))
      setInterim(text)
      clearTimeout(timer)
      timer = setTimeout(() => r.stop(), silence)
    }
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') problem = 'blocked'
      else if (e.error !== 'no-speech' && e.error !== 'aborted') problem = 'failed'
    }
    r.onend = settle
    try { r.start() } catch { problem = 'failed'; settle() }
  }), [accent])
  const stop = useCallback(() => rec.current?.stop(), [])

  return { canListen, line, interim, speak, listen, stop, quiet }
}
