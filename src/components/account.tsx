'use client'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { deleteAccount } from '@/actions/auth'
import type { ErrorKey } from '@/actions/result'
import { Button, Field, inputClass, Notice } from './ui'

export function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const t = useTranslations()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  if (!open) return <Button variant="secondary" onClick={() => setOpen(true)}>{t('settings.delete')}</Button>
  return (
    <form className="grid w-full gap-4" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); start(async () => { const r = await deleteAccount({ email: String(d.get('email')), password: String(d.get('password') ?? '') }); if (r) setError(r.error) }) }}>
      <Notice tone="error">{t('settings.deleteWarning')}</Notice>
      <Field id="del-email" label={t('settings.deleteEmail')}><input id="del-email" name="email" autoFocus type="email" required autoComplete="off" className={inputClass} /></Field>
      {hasPassword && <Field id="del-password" label={t('auth.password')}><input id="del-password" name="password" type="password" required autoComplete="current-password" className={inputClass} /></Field>}
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <div className="flex flex-wrap gap-3"><Button type="submit" busy={pending} className="bg-[#b3123a]! hover:bg-[#8f0d2d]!">{t('settings.deleteNow')}</Button><Button variant="secondary" onClick={() => setOpen(false)}>{t('common.cancel')}</Button></div>
    </form>
  )
}
