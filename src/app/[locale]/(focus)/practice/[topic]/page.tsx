import { getLocale, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { PracticePlayer } from '@/components/practice-player'
import { getDashboard, getGrammar } from '@/lib/data'

export default async function PracticePage({ params, searchParams }: PageProps<'/[locale]/practice/[topic]'>) {
  const [{ topic }, { check }, t, locale] = await Promise.all([params, searchParams, getTranslations('practice'), getLocale()])
  if (topic === 'mistakes') {
    const { weak_topics } = await getDashboard()
    return <PracticePlayer topic={null} check={false} title={t('mistakes')} back="/dashboard" weak={weak_topics.map((w) => w.topic)} />
  }
  const g = (await getGrammar()).find((x) => x.slug === topic)
  if (!g) notFound()
  return <PracticePlayer key={String(check)} topic={g.slug} check={check === '1'} title={g.title[locale]} back={`/grammar/${g.slug}`} weak={[]} />
}
