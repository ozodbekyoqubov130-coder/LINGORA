'use client'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { ACCENTS, GOALS, LEVELS, MINUTES, NATIVE, STYLES, type Accent, type Goal, type Level, type Style } from '@/lib/types'
import { Field, inputClass, Option } from './ui'

export type StudyValues = {
  goals: Goal[]
  daily_minutes: number
  target_level: Level | null
  target_date: string | null
  native_language: (typeof NATIVE)[number]
  accent: Accent
  practice_style: Style
}
type Props = { v: StudyValues; set: (patch: Partial<StudyValues>) => void }

export function GoalsField({ v, set }: Props) {
  const t = useTranslations('goals')
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {GOALS.map((g) => <Option key={g} type="checkbox" checked={v.goals.includes(g)} onChange={(e) => set({ goals: e.target.checked ? [...v.goals, g] : v.goals.filter((x) => x !== g) })}>{t(g)}</Option>)}
    </div>
  )
}
export function MinutesField({ v, set }: Props) {
  const t = useTranslations('common')
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {MINUTES.map((n) => <Option key={n} type="radio" name="minutes" checked={v.daily_minutes === n} onChange={() => set({ daily_minutes: n })}>{t('minutes', { n })}</Option>)}
    </div>
  )
}
export function TargetFields({ v, set }: Props) {
  const t = useTranslations()
  const [tomorrow] = useState(() => new Date(Date.now() + 864e5).toISOString().slice(0, 10))
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field id="target" label={t('onboarding.targetLevel')}>
        <select id="target" className={inputClass} value={v.target_level ?? ''} onChange={(e) => set({ target_level: (e.target.value || null) as Level | null })}>
          <option value="">{t('settings.noTarget')}</option>
          {LEVELS.slice(1).map((l) => <option key={l} value={l}>{l} · {t(`levels.${l}`)}</option>)}
        </select>
      </Field>
      <Field id="date" label={`${t('onboarding.targetDate')} (${t('common.optional')})`}>
        <input id="date" type="date" className={inputClass} min={tomorrow} value={v.target_date ?? ''} onChange={(e) => set({ target_date: e.target.value || null })} />
      </Field>
    </div>
  )
}
export function AboutFields({ v, set }: Props) {
  const t = useTranslations()
  return (
    <div className="grid gap-5">
      <Field id="native" label={t('onboarding.native')}>
        <select id="native" className={inputClass} value={v.native_language} onChange={(e) => set({ native_language: e.target.value as StudyValues['native_language'] })}>
          {NATIVE.map((n) => <option key={n} value={n}>{t(`native.${n}`)}</option>)}
        </select>
      </Field>
      <fieldset className="grid gap-2"><legend className="mb-1.5 font-medium">{t('onboarding.accent')}</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">{ACCENTS.map((a) => <Option key={a} type="radio" name="accent" checked={v.accent === a} onChange={() => set({ accent: a })}>{t(`accents.${a}`)}</Option>)}</div></fieldset>
      <fieldset className="grid gap-2"><legend className="mb-1.5 font-medium">{t('onboarding.style')}</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">{STYLES.map((s) => <Option key={s} type="radio" name="style" checked={v.practice_style === s} onChange={() => set({ practice_style: s })}>{t(`styles.${s}`)}</Option>)}</div></fieldset>
    </div>
  )
}
