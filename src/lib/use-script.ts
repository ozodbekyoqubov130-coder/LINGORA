'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Accent } from './types'

type Line = { who: string; text: string }
type Piece = { who: number; text: string }

/** One sentence at a time: some browsers stop in the middle of a long passage. */
export function pieces(lines: Line[]): Piece[] {
  const people = [...new Set(lines.map((l) => l.who))]
  return lines.flatMap((l) => (l.text.match(/[^.!?]+[.!?]*["”’]?\s*/g) ?? [l.text]).map((text) => ({ who: people.indexOf(l.who), text: text.trim() })).filter((p) => p.text))
}

/** Reads a script aloud with the device's own voices, a different one for each speaker when there are enough. */
export function useScript(lines: Line[], accent: Accent, from: number, onMove: (at: number) => void) {
  const [list] = useState(() => pieces(lines))
  const [at, setAt] = useState(from)
  const [playing, setPlaying] = useState(false)
  const turn = useRef(0)
  const keep = useRef<SpeechSynthesisUtterance | null>(null) // Chrome drops the end event if this is collected

  const pause = useCallback(() => { turn.current++; if ('speechSynthesis' in window) speechSynthesis.cancel(); setPlaying(false) }, [])
  useEffect(() => pause, [pause])

  async function play(start: number, rate: number) {
    const mine = ++turn.current
    speechSynthesis.cancel()
    setPlaying(true)
    const want = accent === 'gb' ? 'en-GB' : 'en-US', lang = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-')
    const all = speechSynthesis.getVoices().filter((v) => lang(v).startsWith('en'))
    const same = all.filter((v) => lang(v) === want), voices = same.length > 1 || !all.length ? same : [...same, ...all.filter((v) => lang(v) !== want)]
    for (let i = start; i < list.length; i++) {
      setAt(i); onMove(i)
      const p = list[i]
      await new Promise<void>((done) => {
        const u = keep.current = new SpeechSynthesisUtterance(p.text)
        const v = voices[p.who % Math.max(1, voices.length)]
        if (v) u.voice = v
        u.lang = v?.lang ?? want
        u.rate = rate
        // With one voice only, pitch tells the speakers apart.
        u.pitch = voices.length > p.who ? 1 : [1, 0.75, 1.3][p.who % 3]
        const guard = setTimeout(done, 4000 + p.text.length * 200) // the end event does not always arrive
        u.onend = u.onerror = () => { clearTimeout(guard); done() }
        speechSynthesis.speak(u)
      })
      if (mine !== turn.current) return
      if (list[i + 1] && list[i + 1].who !== p.who) await new Promise((r) => setTimeout(r, 350))
      if (mine !== turn.current) return
    }
    setAt(list.length); onMove(list.length); setPlaying(false)
  }
  return { at, total: list.length, playing, play, pause }
}
