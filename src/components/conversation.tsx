'use client'
import { ArrowUp, PenLine } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import type { ErrorKey } from '@/actions/result'
import { parseReply } from '@/ai/text'
import { useRouter } from '@/i18n/navigation'
import type { Accent, Conversation } from '@/lib/types'
import { AiNote, useLang } from './ai-parts'
import { ListenButton } from './listen'
import { Button, Notice } from './ui'

const MAX = 40, REPORT_AFTER = 3

export function ConversationView({ conversation: c, accent }: { conversation: Conversation; accent: Accent }) {
  const t = useTranslations()
  const lang = useLang()
  const router = useRouter()
  const [messages, setMessages] = useState(c.messages)
  const [draft, setDraft] = useState('')
  const [partial, setPartial] = useState<string>() // the reply being received
  const [busy, setBusy] = useState<'reply' | 'report'>()
  const [error, setError] = useState<ErrorKey>()
  const end = useRef<HTMLDivElement>(null), field = useRef<HTMLTextAreaElement>(null)
  const sent = messages.filter((m) => m.role === 'learner').length
  const waiting = messages[messages.length - 1].role === 'learner' && !busy // a reply failed, now or on an earlier visit
  const full = sent >= MAX

  useEffect(() => { if (messages.length > 1) end.current?.scrollIntoView({ block: 'end' }) }, [messages, partial, busy])

  async function send(text: string | null) {
    setBusy('reply'); setError(undefined); setPartial('')
    if (text) { setMessages((m) => [...m, { role: 'learner', body: text }]); setDraft('') }
    let raw = '', done = false, failed: ErrorKey = 'aiFailed', stored = false
    try {
      const res = await fetch('/api/ai/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ conversation: c.id, text, lang }) })
      if (!res.ok || !res.body) failed = ((await res.json()) as { error: ErrorKey }).error
      else {
        stored = true
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
        for (let buffer = ''; ;) {
          const { value, done: closed } = await reader.read()
          if (closed) break
          const lines = (buffer + value).split('\n'); buffer = lines.pop()!
          for (const line of lines) {
            const o = JSON.parse(line) as { t?: string; done?: true; error?: ErrorKey }
            if (o.t) setPartial((raw += o.t))
            if (o.done) done = true
            if (o.error) failed = o.error
          }
        }
      }
    } catch {}
    if (done) setMessages((m) => [...m, { role: 'tutor', body: raw.trim() }])
    else {
      setError(failed)
      // The message was not accepted, so give it back to edit or send later.
      if (text && !stored) { setMessages((m) => m.slice(0, -1)); setDraft(text) }
    }
    setPartial(undefined); setBusy(undefined)
    field.current?.focus({ preventScroll: true })
  }
  async function finish() {
    setBusy('report'); setError(undefined)
    const r = await fetch('/api/ai/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ conversation: c.id, lang }) })
      .then((x) => x.json() as Promise<{ ok: true } | { ok: false; error: ErrorKey }>).catch(() => ({ ok: false, error: 'generic' }) as const)
    if (r.ok) return router.refresh()
    setBusy(undefined); setError(r.error)
  }

  return (
    <div className="grid gap-5">
      <ol className="grid gap-4" aria-label={t('tutor.chat')}>{messages.map((m, i) => <Bubble key={i} role={m.role} body={m.body} accent={accent} />)}</ol>
      {partial && <ol><Bubble role="tutor" body={partial} accent={accent} live /></ol>}
      <p role="status" className={busy ? 'text-ink-soft' : 'sr-only'}>{busy === 'report' ? t('tutor.reporting') : busy ? (partial ? '' : t('tutor.thinking')) : messages.length > c.messages.length && messages[messages.length - 1].role === 'tutor' ? parseReply(messages[messages.length - 1].body).text : ''}</p>
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      {waiting && !error && <Notice>{t('tutor.noReply')}</Notice>}
      {waiting && <Button variant="secondary" className="justify-self-start" onClick={() => send(null)}>{t('tutor.askAgain')}</Button>}
      {full && !busy && !waiting && <Notice>{t('errors.full')}</Notice>}
      {!full && !waiting && busy !== 'report' && (
        <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); if (draft.trim() && !busy) send(draft.trim()) }}>
          <label htmlFor="message" className="sr-only">{t('tutor.message')}</label>
          <div className="flex items-end gap-2 rounded-card border border-line bg-surface p-2 focus-within:border-brand">
            <textarea id="message" ref={field} lang="en" rows={2} maxLength={1000} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('tutor.placeholder')}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit() } }}
              className="max-h-48 min-h-12 grow resize-none bg-transparent px-3 py-2 text-base placeholder:text-ink-soft focus-visible:outline-none" />
            <Button type="submit" aria-label={t('tutor.send')} title={t('tutor.send')} disabled={!draft.trim() || !!busy} className="size-12 px-0!"><ArrowUp aria-hidden className="size-5" /></Button>
          </div>
        </form>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button variant={full ? 'primary' : 'secondary'} busy={busy === 'report'} disabled={sent < REPORT_AFTER || !!busy || waiting} onClick={finish}>{t('tutor.finish')}</Button>
        {sent < REPORT_AFTER && <p className="text-ink-soft">{t('tutor.finishAfter', { n: REPORT_AFTER - sent })}</p>}
      </div>
      <AiNote />
      <div ref={end} />
    </div>
  )
}

export function Bubble({ role, body, accent, live }: { role: 'learner' | 'tutor'; body: string; accent: Accent; live?: boolean }) {
  const t = useTranslations('tutor')
  if (role === 'learner') return <li className="max-w-[85%] justify-self-end whitespace-pre-wrap rounded-card rounded-br-md bg-brand-tint px-4 py-3" lang="en"><span className="sr-only">{t('you')}: </span>{body}</li>
  const { fix, text } = parseReply(body)
  return (
    <li className="grid max-w-[92%] gap-2 justify-self-start" aria-hidden={live}>
      <span className="sr-only">{t('title')}: </span>
      {fix && (
        <div className="grid gap-1 rounded-control border-l-4 border-(--right) bg-right-tint px-4 py-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-(--right)"><PenLine aria-hidden className="size-4" />{t('better')}</p>
          <p lang="en" className="font-semibold">{fix.text}</p>{fix.why && <p>{fix.why}</p>}
        </div>
      )}
      {text && <div className="flex items-start gap-1"><p lang="en" className="whitespace-pre-wrap rounded-card rounded-bl-md border border-line bg-surface px-4 py-3">{text}</p>{!live && <ListenButton text={text} accent={accent} />}</div>}
    </li>
  )
}
