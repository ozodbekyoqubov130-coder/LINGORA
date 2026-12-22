'use client'
import { Volume2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { Accent } from '@/lib/types'
import { useSpeech } from '@/lib/use-speech'

/** Reads English text with the device's own voice. Absent when the device has none. */
export function ListenButton({ text, accent }: { text: string; accent: Accent }) {
  const t = useTranslations('common')
  const speech = useSpeech(accent)
  if (!speech.available) return null
  return <button type="button" onClick={() => speech.speak(text)} aria-label={`${t('listen')}: ${text}`} className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-tint text-brand-strong"><Volume2 aria-hidden className="size-5" /></button>
}
