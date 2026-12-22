'use client'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import type { ErrorKey } from '@/actions/result'
import { AIM, taskText, type Category, type Task } from '@/ai/writing-tasks'
import { useRouter } from '@/i18n/navigation'
import { useLang } from './ai-parts'
import { Button, Card, Field, inputClass, Notice, Option } from './ui'

const count = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
type Draft = { body: string; pick: number; own: string }

export function WritingEditor({ category, tasks, left }: { category: Category; tasks: Task[]; left: number }) {
  const t = useTranslations()
  const lang = useLang()
  const router = useRouter()
  const [d, setD] = useState<Draft>({ body: '', pick: 0, own: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ErrorKey>()
  const opened = useRef(0)
  const key = `lingora-draft-${category}`
  const words = count(d.body), own = d.pick === tasks.length, task = tasks[d.pick]

  useEffect(() => {
    opened.current = Date.now()
    // The draft exists only in this browser, so it is read after the page loads.
    try { const s = JSON.parse(localStorage.getItem(key) ?? 'null'); if (s && typeof s.body === 'string' && s.pick <= tasks.length) setD(s) } catch {} // eslint-disable-line react-hooks/set-state-in-effect
  }, [key, tasks.length])
  const change = (x: Partial<Draft>) => { const n = { ...d, ...x }; setD(n); try { localStorage.setItem(key, JSON.stringify(n)) } catch {} }

  async function submit() {
    setBusy(true); setError(undefined)
    const r = await fetch('/api/ai/writing', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ category, task: own ? d.own : taskText(task), body: d.body, seconds: Math.round((Date.now() - opened.current) / 1000), lang }) })
      .then((x) => x.json() as Promise<{ ok: true; data: { id: string } } | { ok: false; error: ErrorKey }>).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (!r.ok) { setBusy(false); return setError(r.error) }
    try { localStorage.removeItem(key) } catch {}
    router.push(`/writing/${r.data.id}`)
  }
  return (
    <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); if (!busy) submit() }}>
      <Card>
        <fieldset disabled={busy} className="grid gap-2.5"><legend className="mb-3 font-display text-lg font-semibold">{t('writing.task')}</legend>
          {tasks.map((x, i) => <Option key={i} type="radio" name="task" checked={d.pick === i} onChange={() => change({ pick: i })}><span lang="en">{x.text}</span></Option>)}
          <Option type="radio" name="task" checked={own} onChange={() => change({ pick: tasks.length })}>{t('writing.own')}</Option>
        </fieldset>
        {own && <div className="mt-4"><Field id="own" label={t('writing.ownLabel')}><input id="own" lang="en" maxLength={500} value={d.own} onChange={(e) => change({ own: e.target.value })} className={inputClass} /></Field></div>}
        {task?.table && (
          <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label={task.table.caption}><table lang="en" className="w-full text-left"><caption className="mb-2 text-left text-ink-soft">{task.table.caption}</caption>
            <thead><tr className="border-b-2 border-line">{task.table.head.map((h, i) => (i ? <th key={i} scope="col" className="px-3 py-2">{h}</th> : <td key={i} />))}</tr></thead>
            <tbody>{task.table.rows.map((r) => <tr key={r[0]} className="border-b border-line">{r.map((x, i) => (i ? <td key={i} className="px-3 py-2">{x}</td> : <th key={i} scope="row" className="py-2 pr-3 font-medium">{x}</th>))}</tr>)}</tbody></table></div>
        )}
      </Card>
      <Card className="grid gap-3">
        <label htmlFor="text" className="font-display text-lg font-semibold">{t('writing.yourText')}</label>
        <textarea id="text" lang="en" rows={14} maxLength={5000} readOnly={busy} value={d.body} onChange={(e) => change({ body: e.target.value })} aria-describedby="count" className={`${inputClass} py-3 leading-relaxed`} />
        <p id="count" className="text-ink-soft">{t('writing.count', { n: words, aim: AIM[category] })}</p>
        {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
        {busy && <Notice>{t('writing.checking')}</Notice>}
        <div className="flex flex-wrap items-center gap-4"><Button type="submit" busy={busy} disabled={words < 5 || !left || (own && !d.own.trim())} className="px-8">{t('writing.submit')}</Button><p className="text-ink-soft">{t(left ? 'writing.left' : 'errors.aiLimit', { n: left })}</p></div>
      </Card>
    </form>
  )
}

/** For a stored text whose feedback did not arrive. */
export function CheckAgain({ id }: { id: string }) {
  const t = useTranslations()
  const lang = useLang()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ErrorKey>()
  return (
    <Card className="grid gap-4"><h2 className="text-lg">{t('writing.noFeedback')}</h2><p>{t('writing.noFeedbackLead')}</p>
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      {busy && <Notice>{t('writing.checking')}</Notice>}
      <Button busy={busy} className="justify-self-start" onClick={async () => {
        setBusy(true); setError(undefined)
        const r = await fetch('/api/ai/writing', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, lang }) })
          .then((x) => x.json() as Promise<{ ok: true; data: { error: ErrorKey | null } } | { ok: false; error: ErrorKey }>).catch(() => ({ ok: false, error: 'generic' }) as const)
        const e = r.ok ? r.data.error : r.error
        if (!e) return router.refresh()
        setBusy(false); setError(e)
      }}>{t('writing.again')}</Button></Card>
  )
}
