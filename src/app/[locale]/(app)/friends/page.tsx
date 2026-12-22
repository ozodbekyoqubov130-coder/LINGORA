import { Flame } from 'lucide-react'
import { getFormatter, getTranslations } from 'next-intl/server'
import { Star } from '@/components/mosaic'
import { AcceptFriend, AddFriend, LeaveSocial, MyCode, RemoveFriend, Report, SocialForm } from '@/components/social'
import { Card } from '@/components/ui'
import { getSocial } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('social'))('title') }
}

export default async function FriendsPage() {
  const [, s, t, f] = await Promise.all([requireLearner(), getSocial(), getTranslations('social'), getFormatter()])
  const head = <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('title')}</h1><p className="text-lg text-ink-soft">{t('lead')}</p></div>
  const sees = <ul className="grid list-disc gap-1.5 pl-5"><li>{t('see1')}</li><li>{t('see2')}</li><li>{t('see3')}</li></ul>
  if (!s) return (
    <div className="mx-auto grid max-w-2xl gap-5">{head}<Card className="grid gap-3"><h2 className="text-lg">{t('whoSees')}</h2>{sees}</Card><Card><SocialForm nickname="" league={false} isNew /></Card></div>
  )
  return (
    <div className="grid gap-5">
      {head}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        <Card className="grid gap-4">
          <h2 className="text-xl">{t('league')}</h2>
          {s.league ? (
            <>
              <div className="flex items-center gap-3"><Star className="size-11 text-gold"><strong className="font-display text-[#0c1640]">{s.league.tier}</strong></Star><p>{t('tier', { n: s.league.tier })} {t('ends', { date: f.dateTime(new Date(s.league.ends), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) })}</p></div>
              <ol className="grid">{s.league.rows.map((r) => (
                <li key={r.id} className={`flex min-h-14 flex-wrap items-center gap-3 rounded-control px-3 py-1.5 ${r.me ? 'bg-brand-tint' : ''}`}>
                  <span className="w-6 text-end font-display font-bold">{r.place}</span><span className="min-w-0 grow break-words font-medium">{r.nickname}{r.me && ` (${t('you')})`}</span><span className="font-semibold text-gold-ink">{f.number(r.xp)} XP</span>{!r.me && <Report id={r.id} name={r.nickname} />}
                </li>
              ))}</ol>
              <p className="text-ink-soft">{t(s.league.rows.length < 5 ? 'small' : 'rules')}</p>
            </>
          ) : <p className="text-ink-soft">{t('notIn')}</p>}
        </Card>
        <div className="grid gap-5">
          {s.received.length > 0 && <Card className="grid gap-3"><h2 className="text-xl">{t('received')}</h2><ul className="divide-y divide-line">{s.received.map((p) => <li key={p.id} className="flex flex-wrap items-center gap-3 py-3"><span className="grow font-medium">{p.nickname}</span><AcceptFriend id={p.id} name={p.nickname} /><RemoveFriend id={p.id} name={p.nickname} kind="decline" /></li>)}</ul></Card>}
          <Card className="grid gap-4">
            <h2 className="text-xl">{t('friends')}</h2>
            {s.friends.length ? <ul className="divide-y divide-line">{s.friends.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"><span className="min-w-0 grow break-words font-medium">{p.nickname}</span><span className="flex items-center gap-1"><Flame aria-label={t('streak')} className="size-4.5 text-gold" />{p.streak}</span><span className="font-semibold text-gold-ink">{t('weekXp', { n: p.xp })}</span><RemoveFriend id={p.id} name={p.nickname} kind="remove" /></li>
            ))}</ul> : <p className="text-ink-soft">{t('noFriends')}</p>}
            {s.sent.length > 0 && <><h3 className="font-semibold">{t('sent')}</h3><ul>{s.sent.map((p) => <li key={p.id} className="flex flex-wrap items-center gap-3 py-2"><span className="grow">{p.nickname}</span><RemoveFriend id={p.id} name={p.nickname} kind="withdraw" /></li>)}</ul></>}
            <div className="grid gap-5 border-t border-line pt-5"><AddFriend /><div className="grid gap-2"><h3 className="font-medium">{t('myCode')}</h3><MyCode key={s.code} code={s.code} /></div></div>
          </Card>
        </div>
      </div>
      <Card className="grid gap-5"><h2 className="text-xl">{t('mine')}</h2><SocialForm nickname={s.nickname} league={s.in_league} isNew={false} /><div className="grid gap-3 border-t border-line pt-5"><h3 className="font-medium">{t('whoSees')}</h3>{sees}<LeaveSocial /></div></Card>
    </div>
  )
}
