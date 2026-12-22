import { getFormatter, getTranslations } from 'next-intl/server'
import { languageModel } from '@/ai'
import { AIM, CATEGORIES } from '@/ai/writing-tasks'
import { AiConsent, RecurringTopics } from '@/components/ai-parts'
import { Card, Notice } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getWritings } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('writing'))('title') }
}

export default async function WritingPage() {
  const [{ profile }, d, t, f] = await Promise.all([requireLearner(), getWritings(), getTranslations(), getFormatter()])
  const ai = languageModel()
  return (
    <div className="grid gap-5">
      <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('writing.title')}</h1><p className="max-w-2xl text-lg text-ink-soft">{t('writing.lead')}</p></div>
      {!ai ? <Notice>{t('errors.aiOff')}</Notice> : !d.consent ? <AiConsent provider={ai.provider} /> : (
        <Card className="grid gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="text-xl">{t('writing.pick')}</h2><p className="text-ink-soft">{t(d.left ? 'writing.left' : 'errors.aiLimit', { n: d.left })}</p></div>
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">{CATEGORIES.map((c) => (
            <li key={c}><Link href={`/writing/new/${c}`} className="grid h-full min-h-16 content-center rounded-control border border-line px-4 py-3 transition-colors hover:border-brand hover:text-brand-strong"><span className="font-semibold">{t(`writing.categories.${c}`)}</span><span className="text-sm text-ink-soft">{t('writing.about', { n: AIM[c] })}</span></Link></li>
          ))}</ul>
          <p className="text-sm text-ink-soft">{t('writing.examNote')}</p>
        </Card>
      )}
      <RecurringTopics items={d.recurring} />
      {d.texts.length > 0 && (
        <Card className="grid gap-2"><h2 className="text-lg">{t('writing.past')}</h2>
          <ul className="divide-y divide-line">{d.texts.map((x) => (
            <li key={x.id}><Link href={`/writing/${x.id}`} className="grid min-h-14 content-center py-2.5 hover:text-brand-strong"><span className="font-medium">{t(`writing.categories.${x.category}`)} <span className="font-normal text-ink-soft">· {f.dateTime(new Date(x.created_at), { day: 'numeric', month: 'long', timeZone: profile.timezone })} · {t('writing.words', { n: x.words })}{!x.checked && ` · ${t('writing.unchecked')}`}</span></span><span lang="en" className="truncate text-ink-soft">{x.start}</span></Link></li>
          ))}</ul></Card>
      )}
    </div>
  )
}
