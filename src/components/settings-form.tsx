'use client'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { saveSettings } from '@/actions/profile'
import type { ErrorKey } from '@/actions/result'
import { AboutFields, GoalsField, MinutesField, TargetFields, type StudyValues } from './study-fields'
import { Button, Card, Field, inputClass, Notice } from './ui'

export function SettingsForm({ initial }: { initial: StudyValues & { full_name: string } }) {
  const t = useTranslations()
  const [v, setV] = useState(initial)
  const [status, setStatus] = useState<ErrorKey | 'saved'>()
  const [pending, start] = useTransition()
  const set = (p: Partial<typeof v>) => { setV({ ...v, ...p }); setStatus(undefined) }
  const missing = !v.full_name.trim() || !v.goals.length
  return (
    <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await saveSettings(v); setStatus(r.ok ? 'saved' : r.error) }) }}>
      <Card className="grid gap-5"><h2 className="text-lg">{t('settings.profile')}</h2>
        <Field id="name" label={t('auth.name')} error={v.full_name.trim() ? undefined : t('errors.name')}><input id="name" className={inputClass} autoComplete="name" maxLength={80} value={v.full_name} onChange={(e) => set({ full_name: e.target.value })} /></Field>
        <AboutFields v={v} set={set} /></Card>
      <Card className="grid gap-5"><h2 className="text-lg">{t('settings.study')}</h2>
        <GoalsField v={v} set={set} />
        <fieldset className="grid gap-2"><legend className="mb-1.5 font-medium">{t('settings.dailyMinutes')}</legend><MinutesField v={v} set={set} /></fieldset>
        <TargetFields v={v} set={set} /></Card>
      {status && <Notice tone={status === 'saved' ? 'success' : 'error'}>{t(status === 'saved' ? 'common.saved' : `errors.${status}`)}</Notice>}
      <Button type="submit" busy={pending} disabled={missing} className="justify-self-start">{t('common.save')}</Button>
    </form>
  )
}
