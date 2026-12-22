import { Check, X } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { ListenButton } from '@/components/listen'
import { buttonClass, Card } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getGrammar } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'
import type { Localised } from '@/lib/types'

type Topic = { intro: Localised; rules: (Localised & { example: string })[]; mistakes: { wrong: string; right: string }[] }

export async function generateMetadata({ params }: PageProps<'/[locale]/grammar/[slug]'>) {
  const [{ slug }, locale, topics] = await Promise.all([params, getLocale(), getGrammar()])
  return { title: topics.find((g) => g.slug === slug)?.title[locale] }
}

export default async function GrammarTopicPage({ params }: PageProps<'/[locale]/grammar/[slug]'>) {
  const [{ slug }, { db, profile }, topics, t, locale] = await Promise.all([params, requireLearner(), getGrammar(), getTranslations(), getLocale()])
  const g = topics.find((x) => x.slug === slug)
  if (!g) notFound()
  const { data, error } = await db.from('grammar_topics').select('intro,rules,mistakes').eq('slug', slug).single<Topic>()
  if (error) throw new Error(`grammar: ${error.message}`)
  return (
    <article className="mx-auto grid max-w-3xl gap-6">
      <div className="grid gap-3">
        <p><Link href="/grammar" className="font-medium text-brand-strong underline underline-offset-4">{t('grammar.title')}</Link> <span className="text-ink-soft">· {g.level}</span></p>
        <h1 className="text-3xl sm:text-4xl">{g.title[locale]}</h1>
        <p className="text-lg leading-relaxed">{data.intro[locale]}</p>
      </div>
      <Card>
        <h2 className="mb-1 text-lg">{t('grammar.rules')}</h2>
        <ul className="divide-y divide-line">{data.rules.map((r) => (
          <li key={r.example} className="flex items-center justify-between gap-4 py-3.5">
            <div className="grid gap-1"><p>{r[locale]}</p><p lang="en" className="font-display text-lg font-semibold">{r.example}</p></div>
            <ListenButton text={r.example} accent={profile.accent} />
          </li>
        ))}</ul>
      </Card>
      <Card>
        <h2 className="mb-1 text-lg">{t('grammar.mistakes')}</h2>
        <ul className="divide-y divide-line">{data.mistakes.map((m) => (
          <li key={m.wrong} className="grid gap-1.5 py-3.5">
            <p className="flex gap-2.5"><X aria-label={t('grammar.wrong')} className="mt-0.5 size-5 shrink-0 text-wrong" /><span lang="en">{m.wrong}</span></p>
            <p className="flex gap-2.5 font-semibold"><Check aria-label={t('grammar.right')} className="mt-0.5 size-5 shrink-0 text-(--right)" /><span lang="en">{m.right}</span></p>
          </li>
        ))}</ul>
      </Card>
      <div className="grid gap-3">
        <p className="text-ink-soft">{g.checked && <strong className="text-ink">{t('grammar.checked')}. </strong>}{g.answered ? t('grammar.recent', { p: Math.round((g.recent_accuracy ?? 0) * 100), n: Math.min(10, g.answered) }) : t('grammar.notTried')}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/practice/${slug}`} className={buttonClass('primary', 'px-8')}>{t('practice.start')}</Link>
          <Link href={`/practice/${slug}?check=1`} className={buttonClass('secondary')}>{t('practice.startCheck')}</Link>
        </div>
        <p className="text-sm text-ink-soft">{t('grammar.checkNote')}</p>
      </div>
    </article>
  )
}
