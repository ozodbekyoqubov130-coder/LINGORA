import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { languageModel } from '@/ai'
import { CATEGORIES, TASKS, type Category } from '@/ai/writing-tasks'
import { AiConsent } from '@/components/ai-parts'
import { Notice } from '@/components/ui'
import { WritingEditor } from '@/components/writing-editor'
import { Link } from '@/i18n/navigation'
import { getWritings } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'
import { LEVELS } from '@/lib/types'

export async function generateMetadata() {
  return { title: (await getTranslations('writing'))('title') }
}

export default async function NewWritingPage({ params }: PageProps<'/[locale]/writing/new/[category]'>) {
  const category = (await params).category as Category
  if (!CATEGORIES.includes(category)) notFound()
  const [{ level }, d, t] = await Promise.all([requireLearner(), getWritings(), getTranslations()])
  const ai = languageModel()
  // Tasks at or below the learner's level, hardest first. A beginner opening a harder category gets its easiest ones.
  const at = LEVELS.indexOf(level), all = TASKS[category]
  const fit = all.filter((x) => LEVELS.indexOf(x.from) <= at).reverse().slice(0, 3)
  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <div className="grid gap-2"><p><Link href="/writing" className="font-medium text-brand-strong underline underline-offset-4">{t('writing.title')}</Link></p><h1 className="text-3xl sm:text-4xl">{t(`writing.categories.${category}`)}</h1></div>
      {category.startsWith('ielts') && <Notice>{t('writing.examNote')}</Notice>}
      {!ai ? <Notice>{t('errors.aiOff')}</Notice> : d.consent ? <WritingEditor category={category} tasks={fit.length ? fit : all.filter((x) => x.from === all[0].from)} left={d.left} /> : <AiConsent provider={ai.provider} />}
    </div>
  )
}
