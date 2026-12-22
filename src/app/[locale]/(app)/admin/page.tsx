import { getFormatter, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { Limits, Nickname, Publish, Staff } from '@/components/admin'
import { Texts } from '@/components/texts'
import { Card } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getAdminContent, getAdminReports, getAdminSettings, getAdminStats, getRole } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'
import { LEVELS } from '@/lib/types'

export async function generateMetadata() {
  return { title: (await getTranslations('admin'))('title') }
}

const TABS = { stats: ['admin', 'editor', 'analyst'], content: ['admin', 'editor'], names: ['admin', 'editor'], settings: ['admin'] } as const
type Tab = keyof typeof TABS

export default async function AdminPage({ searchParams }: PageProps<'/[locale]/admin'>) {
  const [, role, t, q] = await Promise.all([requireLearner(), getRole(), getTranslations(), searchParams])
  // People without a role see an ordinary "not found". The database checks the role again for every list below.
  if (!role) notFound()
  const allowed = (Object.keys(TABS) as Tab[]).filter((k) => (TABS[k] as readonly string[]).includes(role))
  const tab = allowed.find((k) => k === q.tab) ?? 'stats'
  return (
    <Texts admin><div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <h1 className="text-3xl sm:text-4xl">{t('admin.title')}</h1>
      <nav aria-label={t('admin.title')} className="flex flex-wrap gap-2">{allowed.map((k) => <Link key={k} href={`/admin?tab=${k}`} aria-current={k === tab ? 'page' : undefined} className={`flex min-h-11 items-center rounded-control border px-4 font-medium ${k === tab ? 'border-brand bg-brand-tint text-brand-strong' : 'border-line bg-surface hover:border-brand'}`}>{t(`admin.tab_${k}`)}</Link>)}</nav>
      {tab === 'stats' ? <Stats /> : tab === 'content' ? <Content /> : tab === 'names' ? <Names /> : <Settings />}
    </div></Texts>
  )
}

async function Stats() {
  const [s, t, f] = await Promise.all([getAdminStats(), getTranslations(), getFormatter()])
  const day = (d: string) => f.dateTime(new Date(d), { day: 'numeric', month: 'short', timeZone: 'UTC' })
  const top = Math.max(1, ...s.days.map((d) => d.active)), most = Math.max(1, ...Object.values(s.levels))
  const numbers = [['learners', s.learners], ['onboarded', s.onboarded], ['tested', s.tested], ['active7', s.active7], ['active30', s.active30]] as const
  return (
    <>
      <p className="text-ink-soft">{t('admin.privacy')}</p>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">{numbers.map(([k, n]) => <div key={k} className="flex flex-col-reverse justify-end gap-1 rounded-card border border-line bg-surface p-5 shadow-card"><dt className="text-ink-soft">{t(`admin.${k}`)}</dt><dd className="font-display text-3xl font-bold">{f.number(n)}</dd></div>)}</dl>
      <Card className="grid gap-4"><h2 className="text-lg">{t('admin.days')}</h2>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t('admin.days')}><table className="w-full min-w-md"><thead><tr className="border-b border-line text-left"><th scope="col" className="py-2 pr-3">{t('admin.day')}</th><th scope="col" className="w-full py-2">{t('admin.active')}</th><th scope="col" className="py-2 pl-3 text-end">{t('admin.joined')}</th></tr></thead>
          <tbody>{s.days.map((d) => <tr key={d.day}><th scope="row" className="whitespace-nowrap py-1.5 pr-3 text-left font-normal">{day(d.day)}</th><td className="py-1.5"><span className="flex items-center gap-2"><span className="h-4 rounded-e bg-brand" style={{ width: `${(d.active / top) * 85}%` }} />{d.active}</span></td><td className="py-1.5 pl-3 text-end">{d.new}</td></tr>)}</tbody></table></div></Card>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card className="grid gap-3"><h2 className="text-lg">{t('admin.cohort')}</h2><p>{s.cohort.joined ? t('admin.cohortText', { joined: s.cohort.joined, back: s.cohort.back, pct: Math.round((100 * s.cohort.back) / s.cohort.joined) }) : t('admin.cohortNone')}</p>
          <h2 className="mt-3 text-lg">{t('admin.month')}</h2><ul className="grid gap-1.5">{(['lessons', 'reviews', 'papers', 'speaking'] as const).map((k) => <li key={k} className="flex justify-between gap-3"><span>{t(`admin.m_${k}`)}</span><strong>{f.number(s.month[k])}</strong></li>)}</ul>
          <h2 className="mt-3 text-lg">{t('admin.ai')}</h2>{s.ai.length ? <ul className="grid gap-1.5">{s.ai.map((a) => <li key={a.kind + a.status} className="flex justify-between gap-3"><span>{t(`admin.limit_${a.kind as 'tutor'}`)}, {t(`admin.ai_${a.status as 'ok'}`)}</span><strong>{f.number(a.n)}</strong></li>)}</ul> : <p className="text-ink-soft">{t('admin.none')}</p>}</Card>
        <Card className="grid gap-3"><h2 className="text-lg">{t('admin.levels')}</h2><ul className="grid gap-2">{LEVELS.map((l) => <li key={l} className="flex items-center gap-3"><strong className="w-8">{l}</strong><span className="h-4 rounded-e bg-tile" style={{ width: `${((s.levels[l] ?? 0) / most) * 75}%` }} />{s.levels[l] ?? 0}</li>)}</ul></Card>
      </div>
      <Card className="grid gap-3"><h2 className="text-lg">{t('admin.hard')}</h2><p className="text-ink-soft">{t('admin.hardLead')}</p>{s.hard.length ? <ul className="divide-y divide-line">{s.hard.map((h, i) => <li key={i} className="flex justify-between gap-4 py-2.5"><span lang="en">{h.prompt} <span className="text-ink-soft">({h.source})</span></span><strong className="shrink-0">{Math.round(h.accuracy * 100)}% · {h.answers}</strong></li>)}</ul> : <p className="text-ink-soft">{t('admin.none')}</p>}</Card>
    </>
  )
}

async function Content() {
  const [list, t] = await Promise.all([getAdminContent(), getTranslations()])
  return (
    <>
      <p className="text-ink-soft">{t('admin.contentLead')}</p>
      {(['lesson', 'grammar', 'paper'] as const).map((k) => {
        const items = list.filter((x) => x.kind === k)
        return (
          <details key={k} className="rounded-card border border-line bg-surface p-5 shadow-card"><summary className="cursor-pointer font-display text-lg font-semibold">{t(`admin.kind_${k}`)} ({items.filter((x) => x.published).length}/{items.length})</summary>
            <ul className="divide-y divide-line pt-3">{items.map((x) => { const name = x.title ?? t(`topics.${x.slug}` as 'topics.to_be'); return <li key={x.slug} className="flex flex-wrap items-center gap-3 py-2.5"><strong className="w-8 text-brand-strong">{x.level}</strong><span lang={x.title ? 'en' : undefined} className="min-w-0 grow">{name}{!x.published && <span className="text-ink-soft"> · {t('admin.hidden')}</span>}</span><Publish item={x} name={name} /></li> })}</ul></details>
        )
      })}
    </>
  )
}

async function Names() {
  const [list, t] = await Promise.all([getAdminReports(), getTranslations('admin')])
  return <Card className="grid gap-3"><h2 className="text-lg">{t('tab_names')}</h2>{list.length ? <ul className="divide-y divide-line">{list.map((x) => <li key={x.code} className="flex flex-wrap items-center gap-3 py-3"><strong className="min-w-0 grow break-words">{x.nickname}</strong><span className="text-ink-soft">{t('reports', { n: x.reports })}</span><Nickname code={x.code} name={x.nickname} /></li>)}</ul> : <p className="text-ink-soft">{t('noReports')}</p>}</Card>
}

async function Settings() {
  const [s, t, f] = await Promise.all([getAdminSettings(), getTranslations('admin'), getFormatter()])
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <Card className="grid gap-4"><h2 className="text-lg">{t('limits')}</h2><p className="text-ink-soft">{t('limitsLead')}</p><Limits limits={s.limits} shared={s.shared} /></Card>
      <Card className="grid gap-4"><h2 className="text-lg">{t('staff')}</h2><Staff staff={s.staff} /></Card>
      <Card className="grid gap-3 lg:col-span-2"><h2 className="text-lg">{t('log')}</h2>{s.log.length ? <ul className="divide-y divide-line">{s.log.map((l, i) => <li key={i} className="grid gap-0.5 py-2.5"><p><strong>{t(`log_${l.action as 'publish'}`)}</strong> <span className="break-all text-ink-soft">{Object.entries(l.detail).filter(([k]) => k !== 'user').map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(', ')}</span></p><p className="text-sm text-ink-soft">{f.dateTime(new Date(l.at), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tashkent' })} · {l.email ?? '–'}</p></li>)}</ul> : <p className="text-ink-soft">{t('none')}</p>}</Card>
    </div>
  )
}
