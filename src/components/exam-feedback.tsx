'use client'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { ErrorKey } from '@/actions/result'
import type { Category } from '@/ai/writing-tasks'
import { useRouter } from '@/i18n/navigation'
import { useLang } from './ai-parts'
import { Button, Notice } from './ui'

/** Sends one finished exam text to the writing lab, only when the learner asks. */
export function ExamFeedback({ category, task, body, left }: { category: Category; task: string; body: string; left: number }) {
  const t = useTranslations()
  const lang = useLang()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ErrorKey>()
  return (
    <div className="grid gap-3">
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      {busy && <Notice>{t('writing.checking')}</Notice>}
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="secondary" busy={busy} disabled={!left} onClick={async () => {
          setBusy(true); setError(undefined)
          const r = await fetch('/api/ai/writing', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ category, task, body: body.slice(0, 5000), seconds: 0, lang }) })
            .then((x) => x.json() as Promise<{ ok: true; data: { id: string } } | { ok: false; error: ErrorKey }>).catch(() => ({ ok: false, error: 'generic' }) as const)
          if (r.ok) return router.push(`/writing/${r.data.id}`)
          setBusy(false); setError(r.error)
        }}>{t('papers.askAi')}</Button>
        <p className="text-ink-soft">{t(left ? 'writing.left' : 'errors.aiLimit', { n: left })}</p>
      </div>
    </div>
  )
}
