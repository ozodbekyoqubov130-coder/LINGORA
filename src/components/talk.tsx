'use client'
import { Keyboard, Mic, Send, Square } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { acceptAi } from '@/actions/ai'
import type { ErrorKey } from '@/actions/result'
import { smartReply } from '@/actions/talk'
import type { MaxAnswer } from '@/lib/max-model'
import { Link } from '@/i18n/navigation'
import { buildInterview, CARE, CARE_UZ, IELTS_END, inDistress, isUzbek, mumbled, replyChat, scold, slangIn, slipsIn, startChat, summarise, wantsRepeat, type ChatState, type Feeling, type Step, type TalkMode, type Turn, type UzLine } from '@/lib/talk'
import type { Accent } from '@/lib/types'
import { useVoice } from '@/lib/use-voice'
import { FocusHeader } from './focus-header'
import { Max, type Mood } from './max'
import { Button, buttonClass, Card, inputClass, Notice, Option } from './ui'

type Status = 'idle' | 'talking' | 'listening' | 'thinking' | 'prep'
const PREP = 60

export function Talk({ accent, smart, consent }: { accent: Accent; smart: boolean; consent: boolean }) {
  const t = useTranslations('talk')
  const tError = useTranslations('errors')
  const locale = useLocale()
  const voice = useVoice(accent)
  const [phase, setPhase] = useState<'setup' | 'live' | 'done'>('setup')
  const [mode, setMode] = useState<TalkMode>('chat')
  const [status, setStatus] = useState<Status>('idle')
  const [turns, setTurns] = useState<Turn[]>([])
  const [problem, setProblem] = useState<'blocked' | 'failed' | 'silent'>()
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const [notes, setNotes] = useState('')
  const [left, setLeft] = useState(PREP)
  const [feeling, setFeeling] = useState<Feeling>('calm')
  const [step, setStep] = useState(0)
  const [steps, setSteps] = useState<Step[]>([])
  // Every action by the learner starts a new "move"; anything still running for an old one stops.
  const move = useRef(0)
  const log = useRef<Turn[]>([])
  const chat = useRef<ChatState | null>(null)
  const interview = useRef<{ steps: Step[]; at: number }>({ steps: [], at: 0 }) // read by callbacks that outlive a render
  const [agreed, setAgreed] = useState(consent) // Google's terms: adults only, and their words leave Lingora
  const [scripted, setScripted] = useState<ErrorKey>() // why Max went back to the built-in script
  const smartOn = useRef(false)
  const misses = useRef(0) // failed calls in a row; one busy moment must not switch the model off
  const strikes = useRef(0) // times the learner switched to Uzbek
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => { if (turns.length) end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [turns, status, voice.interim])
  useEffect(() => {
    if (status !== 'prep' || left <= 0) return
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [status, left])

  const add = (turn: Turn) => { log.current = [...log.current, turn]; setTurns(log.current) }
  const say = async (words: string | UzLine, mine: number, mood: Feeling = 'calm') => {
    add(typeof words === 'string' ? { who: 'max', text: words } : { who: 'max', text: words.uz, uz: true })
    setFeeling(mood)
    setStatus('talking')
    await voice.speak(words, mood)
    return mine === move.current
  }

  /** Smart Max's answer, or null. A busy moment is forgiven twice; a used-up limit ends Smart Max at once and says why. */
  const ask = async (form?: FormData): Promise<MaxAnswer | null> => {
    const mine = move.current
    const r = await smartReply(log.current.map(({ who, text }) => ({ who, text: text.slice(0, 1200) })), form).catch(() => ({ error: 'aiFailed' }) as const)
    if (!('error' in r)) { misses.current = 0; return r }
    if (mine !== move.current) return null
    if (++misses.current >= 3 || !['aiBusy', 'aiFailed', 'aiRefused', 'generic'].includes(r.error)) { smartOn.current = false; setScripted(r.error) }
    return null
  }

  const hear = async (mine: number, at: Step | undefined): Promise<void> => {
    if (smartOn.current && mode === 'chat') {
      setStatus('listening')
      const { audio, problem } = await voice.record({ silence: 1500, max: 45_000 })
      if (mine !== move.current) return
      if (!audio) { setProblem(problem ?? 'silent'); if (problem) setTyping(true); return setStatus('idle') }
      setStatus('thinking')
      const form = new FormData()
      form.set('audio', new File([audio], 'speech.wav', { type: 'audio/wav' }))
      const got = await ask(form)
      if (mine !== move.current) return
      if (got?.heard) return answer(got.heard, at, false, got)
      if (got) { setProblem('silent'); return setStatus('idle') }
      // Busy, out of quota or offline: the browser's own recognition takes this turn.
      if (!(await say('Sorry, my ears are ringing! Say that one more time?', mine, 'crazy'))) return
    }
    if (!voice.canListen) { setTyping(true); return setStatus('idle') }
    setStatus('listening')
    const long = at?.part === 2
    const heard = await voice.listen(mode === 'chat' ? { silence: 1700, max: 60_000 } : { silence: long ? 6000 : 2600, max: long ? 120_000 : 60_000 })
    if (mine !== move.current) return
    if (heard.text) return answer(heard.text, at, heard.unclear)
    setProblem(heard.problem ?? 'silent')
    if (heard.problem) setTyping(true)
    setStatus('idle')
  }

  const finish = () => { move.current++; voice.quiet(); setStatus('idle'); setPhase('done') }

  const goTo = async (i: number, mine: number) => {
    const list = interview.current.steps
    interview.current.at = i
    setStep(i)
    if (!(await say(list[i].say, mine))) return
    if (list[i].cue) { setLeft(PREP); return setStatus('prep') }
    await hear(mine, list[i])
  }

  const answer = async (text: string, at: Step | undefined, unclear = false, got: MaxAnswer | null = null): Promise<void> => {
    const mine = ++move.current
    voice.quiet()
    setProblem(undefined)
    setDraft('')
    add({ who: 'you', text })
    const uzbek = isUzbek(text)
    if (inDistress(text)) { if (await say(uzbek ? CARE_UZ : CARE, mine)) finish(); return }
    if (mode === 'ielts') {
      const { steps: list, at: i } = interview.current
      if (at?.part !== 2 && wantsRepeat(text)) { if (await say(list[i].say, mine)) await hear(mine, at); return }
      if (i + 1 < list.length) return goTo(i + 1, mine)
      if (await say(IELTS_END, mine)) finish()
      return
    }
    setStatus('thinking')
    const script = replyChat(chat.current!, text)
    const ending = script.done
    const warmUp = chat.current!.stage < 3 // the opening is always the scripted one
    const asks = smartOn.current && !ending && !got && (!warmUp || uzbek)
    const better = got ?? (asks ? await ask() : null)
    if (mine !== move.current) return
    if (better?.danger) { if (await say(better.uzbek ? CARE_UZ : CARE, mine)) finish(); return }
    const wrongLanguage = uzbek || better?.uzbek
    if (better?.fix) { log.current = log.current.map((x, i) => (i === log.current.length - 1 ? { ...x, fix: better.fix! } : x)); setTurns(log.current) }
    if (wrongLanguage) {
      const s = scold(strikes.current++)
      if (!(await say(s.line, mine, 'angry')) || !(await say(`${s.then} ${chat.current!.last}`, mine, 'angry'))) return
      return hear(mine, at)
    }
    if (!better && unclear) { if (await say(mumbled(), mine, 'crazy')) await hear(mine, at); return }
    const free = ending || warmUp ? null : better
    chat.current = free ? { ...script.state, last: free.reply.match(/[^.!?]+\?/g)?.at(-1)?.trim() ?? free.reply } : script.state
    if (!better) await new Promise((r) => setTimeout(r, 450))
    if (!(await say(free?.reply ?? script.say, mine, free?.feeling ?? script.feeling))) return
    if (ending) return finish()
    await hear(mine, at)
  }

  // Runs inside the click, which is what lets the browser play sound.
  const begin = async () => {
    const mine = ++move.current
    log.current = []; setTurns([]); setNotes(''); setProblem(undefined); setTyping(false); setScripted(undefined)
    smartOn.current = smart && agreed && mode === 'chat'
    strikes.current = 0
    misses.current = 0
    setFeeling('calm')
    setPhase('live')
    if (mode === 'ielts') {
      const list = buildInterview()
      interview.current = { steps: list, at: 0 }
      setSteps(list)
      return goTo(0, mine)
    }
    if (smartOn.current && !consent) void acceptAi(true).catch(() => {}) // stored before the first reply is needed
    const first = startChat()
    chat.current = first.state
    if (await say(first.say, mine, first.feeling)) await hear(mine, undefined)
  }
  const current = mode === 'ielts' ? steps[step] : undefined
  const press = () => {
    if (status === 'listening') return voice.stop()
    const mine = ++move.current
    voice.quiet()
    setProblem(undefined)
    void hear(mine, current)
  }

  if (phase === 'setup') {
    return (
      <>
        <FocusHeader href="/dashboard" exit={t('exit')} total={0} />
        <div className="grid gap-6">
          <Max mood="idle" className="mx-auto w-52" />
          <div className="grid gap-2 text-center"><h1 className="text-3xl sm:text-4xl">{t('title')}</h1><p className="text-lg text-ink-soft">{t('lead')}</p></div>
          <fieldset className="grid gap-3"><legend className="mb-2 font-medium">{t('modeTitle')}</legend>
            {(['chat', 'ielts'] as const).map((m) => <Option key={m} type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} hint={t(`${m}Hint`)}>{t(m)}</Option>)}
          </fieldset>
          {smart && mode === 'chat' && <Option type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} hint={t('smartHint')}>{t('smart')}</Option>}
          {!voice.canListen && <Notice>{t('noMic')}</Notice>}
          <Button onClick={begin} className="min-h-14 text-lg">{t('start')}</Button>
          <p className="text-sm text-ink-soft">{t('privacy')}</p>
        </div>
      </>
    )
  }

  if (phase === 'done') {
    const s = summarise(turns)
    const fixes = turns.filter((x) => x.fix)
    const nothing = !s.slips.length && !fixes.length
    return (
      <div className="animate-rise grid gap-6 pt-6">
        <Max mood="idle" feeling="happy" className="mx-auto w-40" />
        <h1 className="text-center text-3xl sm:text-4xl" role="status">{t('doneTitle')}</h1>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(['answers', 'words', 'average', 'unique'] as const).map((k) => <div key={k} className="rounded-card border border-line bg-surface p-4 text-center"><dd className="font-display text-2xl font-bold">{s[k]}</dd><dt className="text-sm text-ink-soft">{t(`stat_${k}`)}</dt></div>)}
        </dl>
        {s.answers > 0 && <Card className="grid gap-3">
          <h2 className="text-lg">{t('slipsTitle')}</h2>
          {nothing && <p className="text-ink-soft">{t('slipsNone')}</p>}
          <ul className="grid gap-3" lang="en">
            {s.slips.map((x) => <li key={x.wrong}><s className="text-wrong">{x.wrong}</s> → <strong className="text-(--right)">{x.right}</strong></li>)}
            {fixes.map((x, i) => <li key={i} className="grid"><span className="text-ink-soft">{x.text}</span><strong className="text-(--right)">{x.fix}</strong></li>)}
          </ul>
        </Card>}
        <Notice>{t('honest')}</Notice>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard" className={buttonClass('primary', 'px-8')}>{t('home')}</Link>
          <Button variant="secondary" onClick={() => setPhase('setup')} className="px-8">{t('again')}</Button>
        </div>
      </div>
    )
  }

  const mood: Mood = status === 'prep' ? 'idle' : status
  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 bg-page px-4 pb-2 sm:-mx-6 sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <span className="min-w-20 pt-3 font-medium text-ink-soft">{current && t('part', { n: current.part })}</span>
          <Max mood={mood} feeling={feeling} line={voice.line} className="w-36 sm:w-48" />
          <Button variant="quiet" className="min-w-20 px-3!" onClick={finish}>{t('finish')}</Button>
        </div>
        <p className="mt-1 text-center font-medium text-ink-soft" role="status">{t(`status_${status}`)}</p>
      </div>
      <ol className="grid gap-3 py-4 pb-48" lang="en">
        {turns.map((x, i) => {
          const slang = x.who === 'max' && !x.uz && mode === 'chat' ? slangIn(x.text, locale) : []
          const slips = x.who === 'you' && mode === 'chat' && !x.fix ? slipsIn(x.text) : []
          return (
            <li key={i} className={`max-w-[88%] animate-rise rounded-card px-4 py-3 ${x.who === 'max' ? 'justify-self-start border border-line bg-surface' : 'justify-self-end bg-brand text-white dark:bg-[#3d63f5]'}`}>
              <span className="sr-only">{x.who === 'max' ? 'Max: ' : `${t('you')}: `}</span><span lang={x.uz ? 'uz' : undefined}>{x.text}</span>
              {slang.length > 0 && <ul className="mt-2 grid gap-0.5 border-t border-line pt-2 text-sm text-ink-soft">{slang.map((g) => <li key={g.term}><strong className="text-ink">{g.term}</strong>: <span lang={locale}>{g.meaning}</span></li>)}</ul>}
              {(x.fix || slips.length > 0) && <p className="mt-2 border-t border-white/30 pt-2 text-sm">✓ {x.fix ?? slips.map((s) => s.right).join(', ')}</p>}
            </li>
          )
        })}
        {status === 'listening' && voice.interim && <li className="max-w-[88%] justify-self-end rounded-card border-2 border-dashed border-brand px-4 py-3">{voice.interim}</li>}
        {current?.cue && (status === 'prep' || status === 'listening' || status === 'idle') && (
          <li className="grid gap-3 rounded-card border-2 border-violet bg-violet-tint p-5">
            <p className="font-display text-lg font-semibold">{current.cue.topic}</p>
            <div><p>You should say:</p><ul className="list-disc pl-6">{current.cue.points.map((p) => <li key={p}>{p}</li>)}</ul><p>{current.cue.last}</p></div>
            <textarea aria-label={t('notes')} placeholder={t('notes')} value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={`${inputClass} py-3`} />
          </li>
        )}
      </ol>
      <div ref={end} className="scroll-mb-44" />
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
        <div className="mx-auto grid max-w-2xl justify-items-center gap-3 px-4">
          {scripted && <p role="status" className="text-center text-sm text-ink-soft">{tError(scripted)} {t('scripted')}</p>}
          {problem && <p role="alert" className="text-center text-sm font-medium text-wrong">{t(`problem_${problem}`)}</p>}
          {status === 'prep' ? <Button onClick={press} className="px-8"><Mic aria-hidden className="size-5" />{left > 0 ? t('speakNow', { s: left }) : t('timeUp')}</Button> : (
            <div className="flex items-center gap-4">
              <span className="size-12" />
              <button type="button" onClick={press} disabled={status === 'thinking' || (!voice.canListen && !(smart && agreed))} aria-label={t(status === 'listening' ? 'stopMic' : 'micOn')}
                className={`grid size-18 place-items-center rounded-full text-white transition-colors disabled:opacity-40 ${status === 'listening' ? 'bg-[#c22f4b] shadow-[0_0_0_calc(var(--voice,0)*1.5rem)_rgb(194_47_75/0.3)]' : 'bg-brand dark:bg-[#3d63f5]'}`}>
                {status === 'listening' ? <Square aria-hidden className="size-7 fill-current" /> : <Mic aria-hidden className="size-8" />}
              </button>
              <button type="button" onClick={() => setTyping(!typing)} aria-pressed={typing} aria-label={t('type')} title={t('type')} className="grid size-12 place-items-center rounded-full text-ink-soft hover:bg-brand-tint"><Keyboard aria-hidden className="size-6" /></button>
            </div>
          )}
          {typing && status !== 'prep' && (
            <form className="flex w-full gap-2" onSubmit={(e) => { e.preventDefault(); if (draft.trim() && status !== 'thinking') void answer(draft.trim(), current) }}>
              <input aria-label={t('type')} placeholder={t('typeHere')} lang="en" value={draft} maxLength={600} onChange={(e) => setDraft(e.target.value)} className={inputClass} />
              <Button type="submit" aria-label={t('send')} disabled={!draft.trim() || status === 'thinking'}><Send aria-hidden className="size-5" /></Button>
            </form>
          )}
        </div>
      </div>
    </>
  )
}
