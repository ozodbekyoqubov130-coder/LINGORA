'use client'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { startConversation } from '@/actions/ai'
import type { ErrorKey } from '@/actions/result'
import { MODES, type Mode, type Scenario } from '@/ai/scenarios'
import { useRouter } from '@/i18n/navigation'
import { Button, Card, Notice, Option } from './ui'

export function TutorStart({ scenarios, left }: { scenarios: Scenario[]; left: number }) {
  const t = useTranslations()
  const router = useRouter()
  const [scenario, setScenario] = useState<Scenario>(scenarios[0])
  const [mode, setMode] = useState<Mode>('immediate')
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  return (
    <Card>
      <form className="grid gap-7" onSubmit={(e) => { e.preventDefault(); start(async () => {
        const r = await startConversation(scenario, mode).catch(() => ({ ok: false, error: 'generic' }) as const)
        if (r.ok) router.push(`/tutor/${r.data}`)
        else setError(r.error)
      }) }}>
        <fieldset className="grid gap-3">
          <legend className="mb-3 font-display text-xl font-semibold">{t('tutor.pick')}</legend>
          <div className="grid gap-2.5 sm:grid-cols-2">{scenarios.map((s) => <Option key={s} type="radio" name="scenario" checked={scenario === s} onChange={() => setScenario(s)} hint={t(`tutor.leads.${s}`)}>{t(`tutor.scenarios.${s}`)}</Option>)}</div>
        </fieldset>
        <fieldset className="grid gap-3">
          <legend className="mb-3 font-display text-xl font-semibold">{t('tutor.modeTitle')}</legend>
          <div className="grid gap-2.5 sm:grid-cols-2">{MODES.map((m) => <Option key={m} type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} hint={t(`tutor.modeLeads.${m}`)}>{t(`tutor.modes.${m}`)}</Option>)}</div>
        </fieldset>
        {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
        <div className="flex flex-wrap items-center gap-4"><Button type="submit" busy={pending} disabled={!left} className="px-8">{t('tutor.start')}</Button><p className="text-ink-soft">{t(left ? 'tutor.left' : 'errors.aiLimit', { n: left })}</p></div>
      </form>
    </Card>
  )
}
