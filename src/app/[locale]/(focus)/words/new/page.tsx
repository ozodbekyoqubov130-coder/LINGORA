import { getLocale } from 'next-intl/server'
import { NewWords } from '@/components/new-words'
import { getNewWords, getVocabulary } from '@/lib/data'
import { requireLearner, translationLang } from '@/lib/supabase'

export default async function NewWordsPage({ searchParams }: PageProps<'/[locale]/words/new'>) {
  const { topic: raw } = await searchParams
  const [{ profile }, v, locale] = await Promise.all([requireLearner(), getVocabulary(), getLocale()])
  const topic = v.topics.find((x) => x.topic === raw)?.topic ?? null
  return <NewWords initial={await getNewWords(topic)} topic={topic} lang={translationLang(locale, profile.native_language)} accent={profile.accent} limitReached={v.new_left === 0} />
}
