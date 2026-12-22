import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { Star } from '@/components/mosaic'
import { buttonClass, Card } from '@/components/ui'
import { OwnWordForm, WordList } from '@/components/word-list'
import { Link } from '@/i18n/navigation'
import { getVocabulary } from '@/lib/data'
import { requireLearner, translationLang } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('words'))('title') }
}

export default async function WordsPage() {
  const [{ profile }, v, t, f, locale] = await Promise.all([requireLearner(), getVocabulary(), getTranslations(), getFormatter(), getLocale()])
  const now = new Date()
  const day = (iso: string) => f.dateTime(new Date(iso), { day: 'numeric', month: 'long', timeZone: profile.timezone })
  const words = v.words.map((w) => ({ ...w, due: new Date(w.due_at) > now ? day(w.due_at) : null }))
  const left = v.topics.reduce((n, x) => n + x.total - x.added, 0)
  return (
    <div className="grid gap-5">
      <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('words.title')}</h1><p className="max-w-2xl text-lg text-ink-soft">{t('words.lead')}</p></div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="grid content-between gap-6 rounded-card bg-night p-6 text-white sm:p-8">
          <div className="grid gap-2"><h2 className="text-3xl">{t('words.dueTitle', { n: v.due })}</h2>
            {v.due === 0 && <p className="text-[#dfe5ff]">{v.next_due ? t('words.nextDue', { date: day(v.next_due) }) : t('words.startFirst')}</p>}</div>
          {v.due > 0 && <Link href="/words/review" className={buttonClass('light', 'justify-self-start px-7')}>{t('words.reviewNow')}</Link>}
        </section>
        <Card className="grid content-between gap-4">
          <div className="grid gap-1.5"><h2 className="text-lg">{t('words.newTitle')}</h2>
            <p className="text-ink-soft">{!left ? t('words.noneLead') : v.new_left ? t('words.newLeft', { n: v.new_left }) : t('words.limitLead')}</p></div>
          {left > 0 && v.new_left > 0 && <Link href="/words/new" className={buttonClass(v.due ? 'secondary' : 'primary', 'justify-self-start')}>{t('words.learnNew')}</Link>}
        </Card>
      </div>
      <Card className="grid gap-4">
        <h2 className="text-lg">{t('words.topicsTitle')}</h2>
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">{v.topics.map((x) => {
          const body = <><Star filled={x.added === x.total} className={`size-6 shrink-0 ${x.added === x.total ? 'text-tile' : 'text-line'}`} /><span className="grow font-medium">{t(`wordTopics.${x.topic}` as 'wordTopics.food')}</span><span className="text-ink-soft">{x.added}/{x.total}</span></>
          const cls = 'flex min-h-12 items-center gap-3'
          return <li key={x.topic}>{x.added < x.total && v.new_left > 0 ? <Link href={`/words/new?topic=${x.topic}`} className={`${cls} hover:text-brand-strong`}>{body}</Link> : <div className={cls}>{body}</div>}</li>
        })}</ul>
      </Card>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <WordList words={words} collections={v.collections} lang={translationLang(locale, profile.native_language)} accent={profile.accent} />
        <OwnWordForm collections={v.collections} />
      </div>
    </div>
  )
}
