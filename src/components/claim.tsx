'use client'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { claimChallenge } from '@/actions/learning'
import type { ErrorKey } from '@/actions/result'
import { Button, Notice } from './ui'

export function Claim({ reward }: { reward: number }) {
  const t = useTranslations()
  const [pending, start] = useTransition()
  const [error, setError] = useState<ErrorKey>()
  return (
    <div className="grid gap-2">
      <Button busy={pending} onClick={() => start(async () => { const r = await claimChallenge(); setError(r.ok ? undefined : r.error) })}>{t('dashboard.claim', { n: reward })}</Button>
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
    </div>
  )
}
