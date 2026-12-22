'use client'
import { Copy, Flag } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { acceptFriend, addFriend, claimMission, type FriendAnswer, leaveSocial, removeFriend, renewCode, reportNickname, saveSocial } from '@/actions/social'
import type { ErrorKey } from '@/actions/result'
import { Act } from './act'
import { Button, Field, inputClass, Notice, Option } from './ui'

const fail = () => ({ ok: false, error: 'generic' }) as const

export function ClaimMission({ id, reward }: { id: string; reward: number }) {
  const t = useTranslations('dashboard')
  return <Act variant="primary" run={() => claimMission(id)}>{t('claim', { n: reward })}</Act>
}

export function SocialForm({ nickname, league, isNew }: { nickname: string; league: boolean; isNew: boolean }) {
  const t = useTranslations()
  const [name, setName] = useState(nickname)
  const [on, setOn] = useState(league)
  const [error, setError] = useState<ErrorKey>()
  const [saved, setSaved] = useState(false)
  const [pending, start] = useTransition()
  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); setSaved(false); start(async () => { const r = await saveSocial(name, on).catch(fail); setError(r.ok ? undefined : r.error); setSaved(r.ok) }) }}>
      <Field id="nickname" label={t('social.nickname')} hint={t('social.nicknameHint')} error={error && t(`errors.${error}`)}>
        <input id="nickname" required minLength={3} maxLength={20} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} aria-describedby="nickname-note" aria-invalid={!!error || undefined} className={inputClass} />
      </Field>
      <Option type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} hint={t('social.joinHint')}>{t('social.join')}</Option>
      <div className="flex flex-wrap items-center gap-4"><Button type="submit" busy={pending}>{t(isNew ? 'social.begin' : 'common.save')}</Button>{saved && !isNew && <span role="status" className="text-ink-soft">{t('papers.allSaved')}</span>}</div>
    </form>
  )
}

export function AddFriend() {
  const t = useTranslations()
  const [code, setCode] = useState('')
  const [answer, setAnswer] = useState<FriendAnswer>()
  const [error, setError] = useState<ErrorKey>()
  const [pending, start] = useTransition()
  return (
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await addFriend(code).catch(fail); setAnswer(r.ok ? r.data : undefined); setError(r.ok ? undefined : r.error); if (r.ok && (r.data === 'sent' || r.data === 'accepted')) setCode('') }) }}>
      <Field id="code" label={t('social.friendCode')}><div className="flex flex-wrap gap-3"><input id="code" required maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} className={`${inputClass} max-w-52 uppercase tracking-widest`} /><Button type="submit" variant="secondary" busy={pending}>{t('social.ask')}</Button></div></Field>
      {answer && <Notice tone={answer === 'sent' || answer === 'accepted' ? 'success' : 'info'}>{t(`social.answer_${answer}`)}</Notice>}
      {error && <Notice tone="error">{t(`errors.${error}`)}</Notice>}
    </form>
  )
}

export function MyCode({ code }: { code: string }) {
  const t = useTranslations('social')
  const [copied, setCopied] = useState(false)
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3"><code className="rounded-control bg-sunken px-4 py-2.5 font-display text-xl font-bold tracking-[0.2em]">{code}</code>
        <Button variant="secondary" onClick={() => navigator.clipboard.writeText(code).then(() => setCopied(true), () => {})}><Copy aria-hidden className="size-4.5" />{t(copied ? 'copied' : 'copy')}</Button></div>
      <Act ask={t('renewAsk')} run={renewCode}>{t('renew')}</Act>
    </div>
  )
}

export function AcceptFriend({ id, name }: { id: string; name: string }) { const t = useTranslations('social'); return <Act variant="primary" label={`${t('accept')}: ${name}`} run={() => acceptFriend(id)}>{t('accept')}</Act> }
export function RemoveFriend({ id, name, kind }: { id: string; name: string; kind: 'remove' | 'decline' | 'withdraw' }) { const t = useTranslations('social'); return <Act label={`${t(kind)}: ${name}`} ask={kind === 'remove' ? t('removeAsk', { name }) : undefined} run={() => removeFriend(id)}>{t(kind)}</Act> }
export function LeaveSocial() { const t = useTranslations('social'); return <Act ask={t('leaveAsk')} run={leaveSocial}>{t('leave')}</Act> }
export function Report({ id, name }: { id: string; name: string }) { const t = useTranslations('social'); return <Act className="min-h-11! px-3!" label={`${t('report')}: ${name}`} ask={t('reportAsk', { name })} done={t('reported')} run={() => reportNickname(id)}><Flag aria-hidden className="size-4" /></Act> }
