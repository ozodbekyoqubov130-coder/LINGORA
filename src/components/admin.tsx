'use client'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { decideNickname, publish, saveLimits, setRole } from '@/actions/admin'
import type { ErrorKey, Result } from '@/actions/result'
import type { AdminContent, AdminSettings, Role } from '@/lib/types'
import { Act } from './act'
import { Button, Field, inputClass, Notice } from './ui'

function useSave() {
  const [pending, start] = useTransition()
  const [error, setError] = useState<ErrorKey>()
  const [saved, setSaved] = useState(false)
  return { pending, error, saved, save: (run: () => Promise<Result<unknown>>) => { setSaved(false); start(async () => { const r = await run().catch(() => ({ ok: false, error: 'generic' }) as const); setError(r.ok ? undefined : r.error); setSaved(r.ok) }) } }
}

export function Publish({ item, name }: { item: AdminContent[number]; name: string }) {
  const t = useTranslations('admin')
  const on = item.published
  return <Act label={`${t(on ? 'hide' : 'show')}: ${name}`} ask={on ? t('hideAsk') : undefined} run={() => publish({ kind: item.kind, slug: item.slug, on: !on })}>{t(on ? 'hide' : 'show')}</Act>
}
export function Nickname({ code, name }: { code: string; name: string }) {
  const t = useTranslations('admin')
  return <div className="flex flex-wrap gap-2"><Act label={`${t('reset')}: ${name}`} run={() => decideNickname(code, true)}>{t('reset')}</Act><Act label={`${t('keep')}: ${name}`} run={() => decideNickname(code, false)}>{t('keep')}</Act></div>
}

const KINDS = ['tutor', 'talk', 'report', 'writing'] as const
export function Limits({ limits, shared }: Pick<AdminSettings, 'limits' | 'shared'>) {
  const t = useTranslations()
  const { pending, error, saved, save } = useSave()
  const field = (id: string, label: string, value: number, max: number) => <Field key={id} id={id} label={label}><input id={id} name={id} type="number" min={0} max={max} required defaultValue={value} className={inputClass} /></Field>
  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget), n = (k: string) => Number(d.get(k)); save(() => saveLimits({ limits: { tutor: n('tutor'), talk: n('talk'), report: n('report'), writing: n('writing') }, day: n('day'), minute: n('minute') })) }}>
      <div className="grid gap-4 sm:grid-cols-2">{KINDS.map((k) => field(k, t(`admin.limit_${k}`), limits[k], 999))}{field('day', t('admin.sharedDay'), shared.day, 100000)}{field('minute', t('admin.sharedMinute'), shared.minute, 1000)}</div>
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <div className="flex items-center gap-4"><Button type="submit" busy={pending}>{t('common.save')}</Button>{saved && <span role="status">{t('papers.allSaved')}</span>}</div>
    </form>
  )
}

const ROLES: Role[] = ['admin', 'editor', 'analyst']
export function Staff({ staff }: Pick<AdminSettings, 'staff'>) {
  const t = useTranslations()
  const { pending, error, saved, save } = useSave()
  return (
    <div className="grid gap-5">
      <ul className="divide-y divide-line">{staff.map((s) => <li key={s.email} className="flex flex-wrap items-center gap-3 py-3"><span className="min-w-0 grow break-all">{s.email}</span><strong>{t(`admin.role_${s.role}`)}</strong>{!s.me && <Act label={`${t('admin.removeRole')}: ${s.email}`} ask={t('admin.removeRoleAsk')} run={() => setRole(s.email, null)}>{t('admin.removeRole')}</Act>}</li>)}</ul>
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); save(() => setRole(String(d.get('email')), String(d.get('role')))) }}>
        <Field id="email" label={t('admin.email')} hint={t('admin.emailHint')}><input id="email" name="email" type="email" required autoComplete="off" aria-describedby="email-note" className={inputClass} /></Field>
        <Field id="role" label={t('admin.role')}><select id="role" name="role" defaultValue="analyst" className={inputClass}>{ROLES.map((r) => <option key={r} value={r}>{t(`admin.role_${r}`)}</option>)}</select></Field>
        <ul className="grid list-disc gap-1 pl-5 text-ink-soft">{ROLES.map((r) => <li key={r}>{t(`admin.can_${r}`)}</li>)}</ul>
        {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
        <div className="flex items-center gap-4"><Button type="submit" busy={pending}>{t('admin.give')}</Button>{saved && <span role="status">{t('papers.allSaved')}</span>}</div>
      </form>
    </div>
  )
}
