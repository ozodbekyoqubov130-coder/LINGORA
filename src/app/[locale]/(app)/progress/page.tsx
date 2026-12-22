import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { Star } from '@/components/mosaic'
import { Bar, buttonClass, Card } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getGrammar, getProgress } from '@/lib/data'

const MIN_REVIEWS = 10

export async function generateMetadata() {
  return { title: (await getTranslations('progress'))('title') }
}

export default async function ProgressPage() {
  const [p, grammar, t, f, locale] = await Promise.all([getProgress(), getGrammar(), getTranslations(), getFormatter(), getLocale()])
  const weeks = Array.from({ length: Math.ceil(p.days.length / 7) }, (_, i) => p.days.slice(i * 7, i * 7 + 7))
  const day = (iso: string) => f.dateTime(new Date(iso), { timeZone: 'UTC', day: 'numeric', month: 'long' })
  const active = p.days.filter((d) => d.answered >= 5).length
  const strengths = ['new', 'learning', 'growing', 'strong'] as const
  const words = strengths.reduce((n, s) => n + p.words[s], 0)
  const tried = grammar.filter((g) => g.answered >= 5).sort((a, b) => (a.recent_accuracy ?? 0) - (b.recent_accuracy ?? 0))
  const long = p.totals.seconds >= 36_000 // ten hours
  const totals = [['answers', f.number(p.totals.answered)], long ? ['hours', f.number(Math.round(p.totals.seconds / 3600))] as const : ['minutes', f.number(Math.round(p.totals.seconds / 60))] as const, ['activeDays', f.number(p.totals.active_days)], ['xp', f.number(p.totals.xp)]] as const
  return (
    <div className="grid gap-5">
      <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('progress.title')}</h1><p className="text-lg text-ink-soft">{t('progress.lead')}</p></div>
      <Card>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">{totals.map(([k, v]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="text-ink-soft">{t(`progress.${k}`)}</dt><dd className="font-display text-3xl font-semibold">{v}</dd></div>)}</dl>
      </Card>
      <Card className="grid gap-4">
        <div><h2 className="text-lg">{t('progress.weeks')}</h2><p className="text-ink-soft">{t('progress.weeksNote', { n: active })}</p></div>
        <div className="grid grid-cols-12 gap-0.5 sm:gap-1.5" role="img" aria-label={t('progress.weeksNote', { n: active })}>
          {weeks.map((w) => (
            <div key={w[0].day} className="grid content-start justify-items-center gap-0.5 sm:gap-1">
              {w.map((d) => <span key={d.day} title={`${day(d.day)}: ${t('progress.answersN', { n: d.answered })}`}><Star filled={d.answered >= 5} className={`size-5 sm:size-7 ${d.answered >= 5 ? 'text-tile' : 'text-line'}`} /></span>)}
            </div>
          ))}
        </div>
        <p className="flex justify-between text-sm text-ink-soft"><span>{day(p.days[0].day)}</span><span>{t('dashboard.today')}</span></p>
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="grid content-start gap-4">
          <h2 className="text-lg">{t('progress.wordsTitle')}</h2>
          {words ? (
            <>
              <ul className="grid gap-3.5">{strengths.map((s) => <li key={s} className="grid gap-1.5"><p className="flex justify-between gap-3"><span className="font-medium">{t(`words.strength_${s}`)}</span><span>{p.words[s]}</span></p><Bar value={p.words[s] / words} label={t(`words.strength_${s}`)} className={s === 'strong' ? 'bg-tile' : 'bg-brand'} /></li>)}</ul>
              <p className="border-t border-line pt-4">{p.recall.reviews >= MIN_REVIEWS && p.recall.rate !== null ? t('progress.recall', { p: Math.round(p.recall.rate * 100), n: p.recall.reviews }) : t('progress.recallMore', { n: MIN_REVIEWS - p.recall.reviews })}</p>
            </>
          ) : <><p className="text-ink-soft">{t('words.empty')}</p><Link href="/words" className={buttonClass('secondary', 'justify-self-start')}>{t('words.learnNew')}</Link></>}
        </Card>
        <Card className="grid content-start gap-4">
          <h2 className="text-lg">{t('progress.grammarTitle')}</h2>
          {tried.length ? <ul className="grid gap-3.5">{tried.map((g) => <li key={g.slug} className="grid gap-1.5"><p className="flex justify-between gap-3"><Link href={`/grammar/${g.slug}`} className="font-medium hover:text-brand-strong hover:underline">{g.title[locale]}</Link><span>{Math.round((g.recent_accuracy ?? 0) * 100)}%</span></p><Bar value={g.recent_accuracy ?? 0} label={g.title[locale]} /></li>)}</ul>
            : <p className="text-ink-soft">{t('progress.grammarNone')}</p>}
          <p className="text-sm text-ink-soft">{t('progress.grammarNote')}</p>
        </Card>
      </div>
      <Card className="grid gap-3">
        <h2 className="text-lg">{t('progress.levelTitle')}</h2>
        {p.assessments.length ? <ul className="divide-y divide-line">{p.assessments.map((a) => <li key={a.completed_at} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5"><strong className="font-display text-xl">{a.level}</strong><span>{f.dateTime(new Date(a.completed_at), { dateStyle: 'long' })}</span><span className="text-ink-soft">{t('result.confidence')}: {Math.round(a.confidence * 100)}%</span></li>)}</ul>
          : <p className="text-ink-soft">{t('progress.levelNone')}</p>}
        <p className="text-sm text-ink-soft">{t('landing.footer')}</p>
      </Card>
    </div>
  )
}
