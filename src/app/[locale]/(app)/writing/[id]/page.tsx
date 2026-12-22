import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { languageModel } from '@/ai'
import { DeleteWork } from '@/components/ai-parts'
import { FeedbackView } from '@/components/feedback-view'
import { buttonClass, Card, Notice } from '@/components/ui'
import { CheckAgain } from '@/components/writing-editor'
import { Link } from '@/i18n/navigation'
import { getWriting } from '@/lib/data'

export async function generateMetadata() {
  return { title: (await getTranslations('writing'))('title') }
}

export default async function WritingResultPage({ params }: PageProps<'/[locale]/writing/[id]'>) {
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const [w, t] = await Promise.all([getWriting(id), getTranslations()])
  if (!w) notFound()
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-5">
      <div className="grid gap-2"><p><Link href="/writing" className="font-medium text-brand-strong underline underline-offset-4">{t('writing.title')}</Link></p>
        <h1 className="text-3xl sm:text-4xl">{t(`writing.categories.${w.category}`)}</h1><p className="text-ink-soft">{t('writing.words', { n: w.words })}</p></div>
      <details className="rounded-card border border-line bg-surface p-5"><summary className="min-h-8 cursor-pointer font-semibold">{t('writing.task')}</summary><p lang="en" className="mt-3 whitespace-pre-wrap">{w.task}</p></details>
      {w.feedback ? <FeedbackView body={w.body} feedback={w.feedback} exam={w.category.startsWith('ielts')} /> : (
        <>{languageModel() ? <CheckAgain id={w.id} /> : <Notice>{t('errors.aiOff')}</Notice>}<Card className="grid gap-3"><h2 className="text-lg">{t('writing.original')}</h2><p lang="en" className="whitespace-pre-wrap break-words">{w.body}</p></Card></>
      )}
      <div className="flex flex-wrap items-start gap-x-8 gap-y-3"><Link href="/writing" className={buttonClass('primary')}>{t('writing.another')}</Link><DeleteWork table="writings" id={w.id} back="/writing" /></div>
    </div>
  )
}
