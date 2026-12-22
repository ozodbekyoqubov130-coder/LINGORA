'use client'
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import type { Accent } from './types'

const LANG: Record<Accent, string> = { us: 'en-US', gb: 'en-GB' }
const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null)
const subscribe = (cb: () => void) => {
  synth()?.addEventListener('voiceschanged', cb)
  return () => synth()?.removeEventListener('voiceschanged', cb)
}

/** The device's own English voice. `available` is false when the browser has none. */
export function useSpeech(accent: Accent) {
  const available = useSyncExternalStore(subscribe, () => !!synth()?.getVoices().some((v) => v.lang.startsWith('en')), () => false)
  const [speaking, setSpeaking] = useState(false)
  useEffect(() => () => synth()?.cancel(), [])

  const speak = useCallback((text: string) => {
    const s = synth()
    if (!s) return
    s.cancel()
    const voices = s.getVoices()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = LANG[accent]
    u.voice = voices.find((v) => v.lang.replace('_', '-') === LANG[accent]) ?? voices.find((v) => v.lang.startsWith('en')) ?? null
    u.rate = 0.95
    u.onend = u.onerror = () => setSpeaking(false)
    setSpeaking(true)
    s.speak(u)
  }, [accent])
  return { available, speaking, speak }
}
