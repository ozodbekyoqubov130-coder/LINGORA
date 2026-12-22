'use client'
import { useTranslations } from 'next-intl'
import { type ReactNode, useState, useTransition } from 'react'
import type { ErrorKey, Result } from '@/actions/result'
import { Button, buttonClass } from './ui'

/** A button that runs one server action. `ask` shows a question first; `done` replaces the button afterwards. */
export function Act({ run, children, label, ask, done, variant = 'secondary', className }: { run: () => Promise<Result<unknown>>; children: ReactNode; label?: string; ask?: string; done?: string; variant?: Parameters<typeof buttonClass>[0]; className?: string }) {
  const t = useTranslations()
  const [pending, start] = useTransition()
  const [error, setError] = useState<ErrorKey>()
  const [open, setOpen] = useState(false)
  const [finished, setFinished] = useState(false)
  const go = () => start(async () => {
    const r = await run().catch(() => ({ ok: false, error: 'generic' }) as const)
    setOpen(false); setError(r.ok ? undefined : r.error); setFinished(r.ok)
  })
  if (finished && done) return <p role="status" className="text-ink-soft">{done}</p>
  return (
    <div className="grid justify-items-start gap-2">
      {open ? (
        <div role="group" aria-label={ask} className="grid gap-2"><p>{ask}</p><div className="flex flex-wrap gap-2"><Button autoFocus busy={pending} variant={variant} onClick={go}>{children}</Button><Button variant="secondary" onClick={() => setOpen(false)}>{t('common.cancel')}</Button></div></div>
      ) : <Button aria-label={label} busy={pending} variant={variant} className={className} onClick={ask ? () => setOpen(true) : go}>{children}</Button>}
      {error && <p role="alert" className="text-wrong">{t(`errors.${error}`)}</p>}
    </div>
  )
}
