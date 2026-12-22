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

/** Browsers load voices late: asking too early returns none, and Max would stay silent. */
const voicesReady = () => new Promise<void>((done) => {
  if (!('speechSynthesis' in window) || speechSynthesis.getVoices().length) return done()
  const timer = setTimeout(done, 1500)
  speechSynthesis.addEventListener('voiceschanged', () => { clearTimeout(timer); done() }, { once: true })
})

/** 16 kHz mono WAV: small, and understood everywhere. */
async function toWav(blob: Blob, ctx: AudioContext) {
  const sound = await ctx.decodeAudioData(await blob.arrayBuffer())
  const off = new OfflineAudioContext(1, Math.ceil(sound.duration * 16_000), 16_000)
  const source = off.createBufferSource()
  source.buffer = sound
  source.connect(off.destination)
  source.start()
  const pcm = (await off.startRendering()).getChannelData(0)
  const v = new DataView(new ArrayBuffer(44 + pcm.length * 2))
  const text = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
  text(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); text(8, 'WAVEfmt '); v.setUint32(16, 16, true)
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16_000, true); v.setUint32(28, 32_000, true)
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, pcm.length * 2, true)
  pcm.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 0x7fff, true))
  return new Blob([v.buffer], { type: 'audio/wav' })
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

  const clip = useRef<HTMLAudioElement | null>(null)
  const sound = useRef<AudioContext | null>(null)
  const endRecording = useRef<((drop: boolean) => void) | null>(null)

  useEffect(() => { if ('speechSynthesis' in window) speechSynthesis.getVoices() }, []) // starts loading them

  const quiet = useCallback(() => {
    spoken.current++
    clip.current?.pause()
    endRecording.current?.(true)
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    rec.current?.abort()
    setLine('')
  }, [])
  useEffect(() => quiet, [quiet])

  const speak = useCallback(async (words: string | UzLine, feeling: Feeling = 'calm') => {
    const mine = ++spoken.current
    if (typeof words !== 'string') {
      const audio = clip.current = new Audio(`/max/${words.clip}.wav`)
      setLine(words.uz)
      const played = await new Promise<boolean>((done) => {
        audio.onended = audio.onpause = () => done(true)
        audio.onerror = () => done(false)
        audio.play().catch(() => done(false))
      })
      if (played || mine !== spoken.current) { if (mine === spoken.current) setLine(''); return }
    }
    await voicesReady()
    if (mine !== spoken.current) return
    const canSpeak = 'speechSynthesis' in window
    const uz = typeof words === 'string' || !canSpeak ? null : uzbekVoice(words)
    const text = typeof words === 'string' ? words : (uz?.text ?? words.uz)
    const voice = typeof words === 'string' ? (canSpeak ? chooseVoice(accent) : null) : (uz?.voice ?? null)
    const tone = TONE[feeling]
    // English still works without a listed voice: the browser picks one by language.
    const aloud = canSpeak && (typeof words === 'string' || !!voice)
    if (aloud && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel()
    if (aloud) speechSynthesis.resume()
    // One sentence at a time: some browsers cut long passages off.
    for (const sentence of text.match(/[^.!?]+[.!?]*\s*/g) ?? [text]) {
      if (mine !== spoken.current) return
      setLine(sentence)
      const expected = 500 + sentence.length * 75
      await new Promise<void>((done) => {
        if (!aloud) return void setTimeout(done, expected)
        const u = utterance.current = new SpeechSynthesisUtterance(sentence)
        if (voice) u.voice = voice
        u.lang = voice?.lang ?? LANG[accent]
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
  /** Records until the learner falls silent. Used when a model that knows Uzbek does the listening. */
  const record = useCallback(async ({ silence, max }: { silence: number; max: number }): Promise<{ audio?: Blob; problem?: 'blocked' | 'failed' }> => {
    let stream: MediaStream
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) }
    catch (e) { return { problem: (e as Error)?.name === 'NotAllowedError' ? 'blocked' : 'failed' } }
    try {
      const ctx = sound.current ??= new AudioContext()
      await ctx.resume()
      const meter = ctx.createAnalyser(), source = ctx.createMediaStreamSource(stream)
      meter.fftSize = 1024
      source.connect(meter)
      const wave = new Float32Array(meter.fftSize), chunks: Blob[] = []
      const r = new MediaRecorder(stream)
      r.ondataavailable = (e) => { chunks.push(e.data) }
      const began = performance.now()
      let floor = 0.02, loud = 0, last = 0
      const dropped = await new Promise<boolean>((done) => {
        const over = (drop: boolean) => { clearInterval(timer); endRecording.current = null; r.onstop = () => done(drop); if (r.state === 'inactive') done(drop); else r.stop() }
        const timer = setInterval(() => {
          meter.getFloatTimeDomainData(wave)
          const level = Math.sqrt(wave.reduce((a, x) => a + x * x, 0) / wave.length), now = performance.now()
          floor = Math.min(level, floor * 1.005 + 0.00001) // follows the background noise
          document.documentElement.style.setProperty('--voice', String(Math.min(1, level * 8)))
          if (level > Math.max(0.012, floor * 3)) { loud++; last = now }
          const spoke = loud >= 4
          if (spoke ? now - last > silence || now - began > max : now - began > 9000) over(!spoke)
        }, 50)
        endRecording.current = over
        r.start()
      })
      source.disconnect()
      return dropped ? {} : { audio: await toWav(new Blob(chunks, { type: r.mimeType }), ctx) }
    } catch { return { problem: 'failed' } } finally {
      stream.getTracks().forEach((t) => t.stop())
      document.documentElement.style.removeProperty('--voice')
    }
  }, [])
  const stop = useCallback(() => { rec.current?.stop(); endRecording.current?.(false) }, [])

  return { canListen, line, interim, speak, listen, record, stop, quiet }
}
