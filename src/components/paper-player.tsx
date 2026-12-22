'use client'
import { Clock, Pause, Play, RotateCcw } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, useTransition } from 'react'
import { savePaper, startPaper, submitPaper } from '@/actions/papers'
import type { ErrorKey } from '@/actions/result'
import { Link, useRouter } from '@/i18n/navigation'
import type { Accent, Paper, PaperPart, PaperQuestion } from '@/lib/types'
import { useScript } from '@/lib/use-script'
import { useSpeech } from '@/lib/use-speech'
import { MarkedText, PaperNotes } from './paper-marks'
import { DataTable, PaperText } from './paper-parts'
import { Bar, Button, buttonClass, Card, inputClass, Notice, Option } from './ui'

const never = () => () => {}
const fail = () => ({ ok: false, error: 'generic' }) as const
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const SIZES = [1, 1.15, 1.3]
type Running = Extract<Paper, { questions: PaperQuestion[] }>

export function PaperPlayer({ paper, accent, back }: { paper: Paper; accent: Accent; back: string }) {
  return paper.run ? <Runner key={paper.run.id} paper={paper as Running} accent={accent} /> : <Intro paper={paper} accent={accent} back={back} />
}

function Intro({ paper: p, accent, back }: { paper: Paper; accent: Accent; back: string }) {
  const t = useTranslations()
  const router = useRouter()
  const speech = useSpeech(accent)
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  const silent = p.kind === 'listening' && !speech.available
  return (
    <div className="mx-auto grid max-w-2xl gap-6 pt-6">
      <div className="grid gap-2"><h1 lang="en" className="text-3xl sm:text-4xl">{p.title}</h1><p className="text-lg text-ink-soft">{t(`skills.${p.kind}`)} · {p.level} · {t('common.minutes', { n: p.minutes })}{p.count > 0 && ` · ${t('papers.questions', { n: p.count })}`}</p></div>
      <Card><ul className="grid list-disc gap-2 pl-5">
        {p.exam && <><li>{t('papers.timed', { n: p.minutes })}</li><li>{t('papers.saved')}</li></>}
        {p.kind === 'listening' && <><li>{t(p.exam ? 'papers.once' : 'papers.replay')}</li><li>{t('papers.deviceVoice')}</li></>}
        {p.kind !== 'writing' && <li>{t(p.exam ? 'papers.rawOnly' : 'papers.passAt')}</li>}
        {p.exam && <li>{t('papers.unofficial')}</li>}
      </ul></Card>
      {silent && <Notice tone="error">{t('papers.noVoice')}</Notice>}
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button busy={pending} disabled={silent} className="px-8" onClick={() => start(async () => { const r = await startPaper(p.slug).catch(fail); if (r.ok) router.refresh(); else setError(r.error) })}>{t('papers.start')}</Button>
        <Link href={back} className={buttonClass('secondary')}>{t('common.back')}</Link>
      </div>
    </div>
  )
}

function Runner({ paper: p, accent }: { paper: Running; accent: Accent }) {
  const t = useTranslations()
  const router = useRouter()
  const inBrowser = useSyncExternalStore(never, () => true, () => false) // the place in a recording is known only there
  const [answers, setAnswers] = useState(p.run.answers)
  const [part, setPart] = useState(1)
  const [side, setSide] = useState<'text' | 'questions'>('text') // phones show one at a time
  const [left, setLeft] = useState(p.run.seconds_left)
  const [size, setSize] = useState(1)
  const [ask, setAsk] = useState(false)
  const [error, setError] = useState<ErrorKey>()
  const [saved, setSaved] = useState(true)
  const [pending, start] = useTransition()
  const latest = useRef(answers), sent = useRef(false), changed = useRef(false)

  const submit = useCallback(() => {
    if (sent.current) return
    sent.current = true; setAsk(false)
    start(async () => {
      const r = await submitPaper(p.run.id, latest.current).catch(fail)
      if (r.ok) return router.replace(`/paper-result/${r.data}`)
      sent.current = false; setError(r.error)
    })
  }, [p.run.id, router])

  // The server decides when time is up; this only shows it and hands the paper in.
  useEffect(() => {
    if (p.run.seconds_left === null) return
    const end = Date.now() + p.run.seconds_left * 1000
    const tick = () => { const n = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(n); if (!n) { clearInterval(timer); submit() } }
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [p.run.seconds_left, submit])

  // Answers are stored shortly after the learner stops changing them.
  useEffect(() => {
    if (!changed.current) return
    const timer = setTimeout(async () => {
      const r = await savePaper(p.run.id, answers).catch(fail)
      if (sent.current) return
      setSaved(r.ok)
      if (!r.ok && r.error !== 'timeUp') setError(r.error)
      else setError(undefined)
    }, 1200)
    return () => clearTimeout(timer)
  }, [answers, p.run.id])
  const set = (id: string, v: string) => { latest.current = { ...latest.current, [id]: v }; changed.current = true; setSaved(false); setAnswers(latest.current) }

  const x = p.parts[part - 1], questions = p.questions.filter((q) => q.part === part)
  const ids = p.kind === 'writing' ? p.parts.map((_, i) => String(i + 1)) : p.questions.map((q) => q.id)
  const empty = ids.filter((id) => !answers[id]?.trim()).length
  const go = (n: number) => { setPart(n); setSide('text'); window.scrollTo(0, 0) }
  const jump = (q: PaperQuestion) => { setPart(q.part); setSide('questions'); setTimeout(() => { const el = document.getElementById(`q${q.number}`); el?.scrollIntoView({ block: 'center' }); el?.querySelector<HTMLElement>('input,select')?.focus({ preventScroll: true }) }, 50) }

  const list = (
    <div className="grid content-start gap-6" style={{ zoom: size }}>
      {(x.groups ?? [{ from: questions[0]?.number, to: questions.at(-1)?.number, instruction: '', list: undefined }]).map((g) => (
        <section key={g.from} className="grid gap-4">
          {g.instruction && <div lang="en" className="grid gap-2"><h2 className="text-lg">Questions {g.from}–{g.to}</h2><p>{g.instruction}</p>
            {g.list && <ul className="grid gap-1 rounded-control border border-line bg-sunken px-4 py-3">{g.list.map((l) => <li key={l}>{l}</li>)}</ul>}</div>}
          {questions.filter((q) => q.number >= g.from! && q.number <= g.to!).map((q) => <Question key={q.id} q={q} value={answers[q.id] ?? ''} set={(v) => set(q.id, v)} disabled={pending} />)}
        </section>
      ))}
    </div>
  )
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 lang="en" className="text-xl sm:text-2xl">{p.title}</h1>
        {left !== null && <p role="timer" aria-label={t('papers.timeLeft')} className={`flex items-center gap-2 font-display text-xl font-bold tabular-nums ${left < 300 ? 'text-wrong' : ''}`}><Clock aria-hidden className="size-5" />{clock(left)}</p>}
      </div>
      <div className="mb-5 flex flex-wrap items-start gap-2">
        <div role="group" aria-label={t('papers.size')} className="flex gap-1">{SIZES.map((n, i) => <button key={n} type="button" aria-label={t('papers.sizeN', { n: i + 1 })} aria-pressed={size === n} onClick={() => setSize(n)} style={{ fontSize: `${0.9 + i * 0.2}rem` }} className={`grid size-11 place-items-center rounded-control border font-semibold ${size === n ? 'border-brand bg-brand-tint text-brand-strong' : 'border-line bg-surface hover:border-brand'}`}>A</button>)}</div>
        {inBrowser && p.kind !== 'writing' && <PaperNotes id={p.run.id} />}
      </div>
      {p.parts.length > 1 && <div role="group" aria-label={t('papers.parts')} className="mb-5 flex flex-wrap gap-2">{p.parts.map((_, i) => <button key={i} type="button" aria-pressed={part === i + 1} onClick={() => go(i + 1)} className={`min-h-11 rounded-control border px-4 font-medium ${part === i + 1 ? 'border-brand bg-brand-tint text-brand-strong' : 'border-line bg-surface hover:border-brand'}`}>{t(p.kind === 'writing' ? 'papers.task' : 'papers.part', { n: i + 1 })}</button>)}</div>}

      {p.kind === 'reading' && (
        <>
          <div role="group" aria-label={t('papers.view')} className="mb-4 grid grid-cols-2 gap-2 lg:hidden">{(['text', 'questions'] as const).map((s) => <button key={s} type="button" aria-pressed={side === s} onClick={() => setSide(s)} className={`min-h-11 rounded-control border font-medium ${side === s ? 'border-brand bg-brand-tint text-brand-strong' : 'border-line bg-surface'}`}>{t(s === 'text' ? 'papers.text' : 'papers.questionsTab')}</button>)}</div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className={`${side === 'text' ? '' : 'max-lg:hidden'} lg:sticky lg:top-4 lg:max-h-[calc(100dvh-9rem)] lg:overflow-y-auto`} tabIndex={0} aria-label={t('papers.text')}><div style={{ zoom: size }}>{inBrowser ? <MarkedText key={part} id={`${p.run.id}-${part}`} part={x} /> : <PaperText part={x} />}</div></Card>
            <div className={side === 'questions' ? '' : 'max-lg:hidden'}>{list}</div>
          </div>
        </>
      )}
      {p.kind === 'listening' && <div className="mx-auto grid max-w-3xl gap-6">{p.parts.map((y, i) => inBrowser && i + 1 === part && <Recording key={i} id={`${p.run.id}-${i}`} part={y} accent={accent} exam={p.exam} />)}{list}</div>}
      {p.kind === 'writing' && (
        <div className="mx-auto grid max-w-3xl gap-5">
          <Card className="grid gap-5"><p lang="en" className="text-lg" style={{ zoom: size }}>{x.task}</p>{x.table && <DataTable table={x.table} />}<p className="text-ink-soft">{t('papers.taskAim', { m: x.minutes!, n: x.aim! })}</p></Card>
          <div className="grid gap-2"><label htmlFor="text" className="font-display text-lg font-semibold">{t('writing.yourText')}</label>
            <textarea id="text" key={part} lang="en" rows={16} maxLength={9000} disabled={pending} value={answers[part] ?? ''} onChange={(e) => set(String(part), e.target.value)} aria-describedby="count" className={`${inputClass} py-3 leading-relaxed`} />
            <p id="count" className="text-ink-soft">{t('writing.count', { n: words(answers[part] ?? ''), aim: x.aim! })}</p></div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto grid max-w-6xl gap-3 px-4 sm:px-6">
          {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
          {ask ? (
            <div role="alertdialog" aria-label={t('papers.finish')} className="flex flex-wrap items-center gap-3"><p className="mr-auto">{t(empty ? 'papers.sureEmpty' : 'papers.sure', { n: empty })}</p><Button variant="secondary" onClick={() => setAsk(false)}>{t('papers.goOn')}</Button><Button autoFocus onClick={submit}>{t('papers.submit')}</Button></div>
          ) : (
            <div className="flex items-center gap-3">
              {p.kind !== 'writing' ? <ol className="flex min-w-0 grow gap-1 overflow-x-auto py-1">{questions.map((q) => <li key={q.id}><button type="button" onClick={() => jump(q)} aria-label={`${t('papers.question', { n: q.number })}${answers[q.id]?.trim() ? `, ${t('papers.answered')}` : ''}`} className={`grid size-9 place-items-center rounded-lg border text-sm font-medium ${answers[q.id]?.trim() ? 'border-brand bg-brand-tint text-brand-strong' : 'border-line'}`}>{q.number}</button></li>)}</ol> : <span className="grow" />}
              <span role="status" className="text-sm text-ink-soft max-sm:sr-only">{t(saved ? 'papers.allSaved' : 'papers.saving')}</span>
              <Button busy={pending} className="shrink-0" onClick={() => setAsk(true)}>{t('papers.finish')}</Button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function Question({ q, value, set, disabled }: { q: PaperQuestion; value: string; set: (v: string) => void; disabled: boolean }) {
  const t = useTranslations('papers')
  const number = <span className="mr-2 font-display font-bold text-brand-strong">{q.number}</span>
  if (q.kind === 'choice') return (
    <fieldset id={`q${q.number}`} disabled={disabled} lang="en" className="grid scroll-my-32 gap-2"><legend className="mb-2 text-lg font-medium">{number}{q.prompt}</legend>
      {q.options!.map((o) => <Option key={o} type="radio" name={q.id} checked={value === o} onChange={() => set(o)}>{o}</Option>)}</fieldset>
  )
  if (q.kind === 'select') return (
    <div id={`q${q.number}`} className="grid scroll-my-32 gap-2 sm:grid-cols-[1fr_auto] sm:items-center"><label lang="en" htmlFor={q.id} className="text-lg font-medium">{number}{q.prompt}</label>
      <select id={q.id} lang="en" disabled={disabled} value={value} onChange={(e) => set(e.target.value)} className={`${inputClass} sm:w-28!`}><option value="">–</option>{q.options!.map((o) => <option key={o}>{o}</option>)}</select></div>
  )
  const [before, after] = q.prompt.split('___')
  return (
    <div id={`q${q.number}`} lang="en" className="scroll-my-32 text-lg leading-[3.25rem]">{number}{before}
      <input aria-label={`${t('question', { n: q.number })}: ${before}… ${after}`} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={60} disabled={disabled} value={value} onChange={(e) => set(e.target.value)} className={`${inputClass} inline-block! w-44!`} />{after}</div>
  )
}

/** In an exam paper a part is heard once. The place is remembered for this tab, so a reload does not restart it. */
function Recording({ id, part, accent, exam }: { id: string; part: PaperPart; accent: Accent; exam: boolean }) {
  const t = useTranslations('papers')
  const key = `lingora-heard-${id}`
  const [from] = useState(() => { try { return exam ? Number(sessionStorage.getItem(key)) || 0 : 0 } catch { return 0 } })
  const s = useScript(part.lines!, accent, from, (n) => { if (exam) try { sessionStorage.setItem(key, String(n)) } catch {} })
  const [slow, setSlow] = useState(false)
  const rate = slow ? 0.75 : 0.95, done = s.at >= s.total
  return (
    <Card className="grid gap-4">
      <p lang="en" className="text-lg font-medium">{part.intro}</p>
      <Bar value={s.at / s.total} label={t('heard')} />
      <div className="flex flex-wrap items-center gap-3">
        {exam ? <Button disabled={s.playing || done} onClick={() => s.play(s.at, 0.95)}><Play aria-hidden className="size-5" />{t(s.playing ? 'playing' : done ? 'played' : 'playOnce')}</Button> : (
          <>
            {s.playing ? <Button onClick={s.pause}><Pause aria-hidden className="size-5" />{t('pause')}</Button> : <Button onClick={() => s.play(done ? 0 : s.at, rate)}><Play aria-hidden className="size-5" />{t(done ? 'playAgain' : 'play')}</Button>}
            <Button variant="secondary" onClick={() => s.play(Math.max(0, Math.min(s.at, s.total) - 1), rate)}><RotateCcw aria-hidden className="size-4.5" />{t('lastSentence')}</Button>
            <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={slow} onChange={(e) => { setSlow(e.target.checked); if (s.playing) s.play(s.at, e.target.checked ? 0.75 : 0.95) }} className="size-5 accent-brand" />{t('slow')}</label>
          </>
        )}
      </div>
      <p className="text-ink-soft">{t(exam ? 'readFirst' : 'replay')}</p>
    </Card>
  )
}
