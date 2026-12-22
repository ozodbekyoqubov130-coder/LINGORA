'use client'
import { Eraser, Highlighter, NotebookPen } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { addMark, pieces, type Mark } from '@/lib/marks'
import type { PaperPart } from '@/lib/types'
import { Button, inputClass } from './ui'

function useKept<T>(key: string, empty: T) {
  const [value, setValue] = useState<T>(() => { try { return JSON.parse(sessionStorage.getItem(key) ?? 'null') ?? empty } catch { return empty } })
  return [value, (v: T) => { setValue(v); try { sessionStorage.setItem(key, JSON.stringify(v)) } catch {} }] as const
}

/** A reading text that can be highlighted, as in the computer exam. Highlights stay in this tab. Browser only. */
export function MarkedText({ id, part }: { id: string; part: PaperPart }) {
  const t = useTranslations('papers')
  const [marks, setMarks] = useKept<Mark[]>(`lingora-marks-${id}`, [])
  const [hint, setHint] = useState(false)
  const box = useRef<HTMLElement>(null), held = useRef<Range | null>(null)
  const selected = () => { const s = window.getSelection(); return s?.rangeCount && !s.isCollapsed ? s.getRangeAt(0).cloneRange() : null }

  function highlight() {
    const range = held.current ?? selected()
    held.current = null
    let next = marks
    if (range) box.current?.querySelectorAll<HTMLElement>('[data-p]').forEach((el) => {
      if (!range.intersectsNode(el)) return
      const upTo = (node: Node, offset: number) => { const r = document.createRange(); r.selectNodeContents(el); r.setEnd(node, offset); return r.toString().length }
      const from = el.contains(range.startContainer) ? upTo(range.startContainer, range.startOffset) : 0
      const to = el.contains(range.endContainer) ? upTo(range.endContainer, range.endOffset) : el.textContent!.length
      if (to > from) next = addMark(next, { p: Number(el.dataset.p), from, to })
    })
    setHint(next === marks)
    if (next !== marks) { setMarks(next); window.getSelection()?.removeAllRanges() }
  }
  const text = (s: string, p: number) => <p data-p={p}>{pieces(s, marks.filter((m) => m.p === p)).map((x) => x.mark
    ? <mark key={x.from} title={t('unmark')} onClick={() => { if (window.getSelection()?.isCollapsed !== false) setMarks(marks.filter((m) => m !== x.mark)) }} className="cursor-pointer rounded-xs bg-[#ffe27a] text-[#0c1640]">{x.text}</mark>
    : <span key={x.from}>{x.text}</span>)}</p>
  return (
    <>
      <div className="sticky -top-5 z-10 -mx-1 mb-4 flex flex-wrap items-center gap-2 bg-surface px-1 py-2 sm:-top-6">
        <Button variant="secondary" className="min-h-11!" onPointerDown={() => { held.current = selected() }} onClick={highlight}><Highlighter aria-hidden className="size-4.5" />{t('mark')}</Button>
        {marks.length > 0 && <Button variant="quiet" className="min-h-11!" onClick={() => setMarks([])}><Eraser aria-hidden className="size-4.5" />{t('unmarkAll')}</Button>}
        <p role="status" className="text-sm text-ink-soft">{hint && t('markHint')}</p>
      </div>
      <article ref={box} lang="en" className="grid gap-4 text-[1.0625rem] leading-relaxed">
        {part.title && <h2 className="font-display text-2xl font-semibold leading-tight">{part.title}</h2>}
        {part.paragraphs?.map((p, i) => typeof p === 'string' ? <div key={i}>{text(p, i)}</div> : <div key={i} className="grid grid-cols-[1.75rem_1fr]"><strong className="text-brand-strong">{p.label}</strong>{text(p.text, i)}</div>)}
      </article>
    </>
  )
}

/** The learner's own notes during a paper. They stay in this tab and are not marked. Browser only. */
export function PaperNotes({ id }: { id: string }) {
  const t = useTranslations('papers')
  const [open, setOpen] = useState(false)
  const [note, setNote] = useKept(`lingora-notes-${id}`, '')
  return (
    <div className={open ? 'order-last grid w-full gap-2' : ''}>
      <Button variant="secondary" className="min-h-11! justify-self-start" aria-expanded={open} onClick={() => setOpen(!open)}><NotebookPen aria-hidden className="size-4.5" />{t('notes')}</Button>
      {open && <textarea aria-label={t('notes')} placeholder={t('notesHint')} rows={4} maxLength={4000} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputClass} py-3`} />}
    </div>
  )
}
