'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState, useTransition } from 'react'
import { completeOnboarding } from '@/actions/profile'
import type { ErrorKey } from '@/actions/result'
import { useRouter } from '@/i18n/navigation'
import { LEVELS, type Level } from '@/lib/types'
import { AboutFields, GoalsField, MinutesField, TargetFields, type StudyValues } from './study-fields'
import { Bar, Button, Notice, Option } from './ui'

const DRAFT = 'lingora-onboarding'
type Values = StudyValues & { self_level: Level | null }

export function Onboarding() {
  const t = useTranslations()
  const locale = useLocale()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [v, setV] = useState<Values>({
    goals: [], self_level: null, daily_minutes: 15, target_level: null, target_date: null,
    native_language: locale === 'ru' ? 'ru' : 'uz', accent: 'us', practice_style: 'balanced',
  })
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  const heading = useRef<HTMLHeadingElement>(null)

  // A refresh or an accidental close does not lose the answers.
  useEffect(() => {
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT) ?? 'null')
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage exists only in the browser
      if (d) { setV(d.v); setStep(d.step) }
    } catch { /* no usable draft */ }
  }, [])
  const save = (nv: Values, ns: number) => { try { sessionStorage.setItem(DRAFT, JSON.stringify({ v: nv, step: ns })) } catch { /* storage unavailable */ } }
  const set = (patch: Partial<Values>) => { const n = { ...v, ...patch }; setV(n); save(n, step) }
  const goTo = (n: number) => { setStep(n); save(v, n); requestAnimationFrame(() => heading.current?.focus()) }

  const steps = [
    { title: 'goalsTitle', lead: 'goalsLead', ready: v.goals.length > 0, body: <GoalsField v={v} set={set} /> },
    { title: 'levelTitle', lead: 'levelLead', ready: !!v.self_level, body: (
      <div className="grid gap-2.5">{LEVELS.slice(0, 6).map((l) => <Option key={l} type="radio" name="level" checked={v.self_level === l} onChange={() => set({ self_level: l })} hint={t(`levelHints.${l as 'A0'}`)}>{l} · {t(`levels.${l}`)}</Option>)}</div>) },
    { title: 'timeTitle', lead: 'timeLead', ready: true, body: <MinutesField v={v} set={set} /> },
    { title: 'targetTitle', lead: null, ready: true, body: <TargetFields v={v} set={set} /> },
    { title: 'aboutTitle', lead: null, ready: true, body: <AboutFields v={v} set={set} /> },
  ] as const
  const s = steps[step]
  const last = step === steps.length - 1

  const finish = () => start(async () => {
    const r = await completeOnboarding({ ...v, self_level: v.self_level!, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Tashkent' })
    if (!r.ok) return setError(r.error)
    try { sessionStorage.removeItem(DRAFT) } catch { /* nothing to clear */ }
    router.replace('/placement')
  })

  return (
    <div className="grid gap-7">
      <div className="grid gap-2"><p className="text-ink-soft">{t('onboarding.step', { n: step + 1, total: steps.length })}</p><Bar value={(step + 1) / steps.length} label={t('onboarding.step', { n: step + 1, total: steps.length })} /></div>
      <div className="grid gap-2"><h1 ref={heading} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">{t(`onboarding.${s.title}`)}</h1>{s.lead && <p className="text-lg text-ink-soft">{t(`onboarding.${s.lead}`)}</p>}</div>
      <div key={step} className="animate-rise">{s.body}</div>
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <div className="flex justify-between gap-3">
        {step > 0 ? <Button variant="secondary" onClick={() => goTo(step - 1)}>{t('common.back')}</Button> : <span />}
        <Button disabled={!s.ready} busy={pending} onClick={() => (last ? finish() : goTo(step + 1))}>{last ? t('onboarding.finish') : t('common.next')}</Button>
      </div>
    </div>
  )
}
