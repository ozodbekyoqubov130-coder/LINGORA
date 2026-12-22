'use client'
import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Bar } from './ui'

/** Way out of a focused activity, with progress while questions are running. */
export function FocusHeader({ href, exit, step, total }: { href: string; exit: string; step?: number; total: number }) {
  const t = useTranslations('lesson')
  return (
    <div className="mb-8 flex items-center gap-4">
      <Link href={href} aria-label={exit} title={exit} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-brand-tint"><X aria-hidden className="size-6" /></Link>
      {step !== undefined && <><div className="grow"><Bar value={step / total} label={t('progress', { n: step + 1, total })} /></div><span className="text-ink-soft">{step + 1}/{total}</span></>}
    </div>
  )
}
