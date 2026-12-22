import { getLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { LessonPlayer } from '@/components/lesson-player'
import { redirect } from '@/i18n/navigation'
import { getPath } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'
import type { Exercise } from '@/lib/types'

export default async function LessonPage({ params }: PageProps<'/[locale]/learn/[slug]'>) {
  const { slug } = await params
  const [{ db, profile }, path] = await Promise.all([requireLearner(), getPath()])
  const entry = path.find((l) => l.slug === slug)
  if (!entry) notFound()
  if (!entry.unlocked) redirect({ href: '/learn', locale: await getLocale() })
  const [lesson, exercises, topics] = await Promise.all([
    db.from('lessons').select('id,title,objective,explanation,examples,summary').eq('id', entry.lesson_id).single(),
    db.from('exercises').select('id,position,kind,prompt,options').eq('lesson_id', entry.lesson_id).order('position'),
    db.from('grammar_topics').select('slug'),
  ])
  if (lesson.error || exercises.error) throw new Error(`lesson: ${(lesson.error ?? exercises.error)!.message}`)
  return <LessonPlayer lesson={{ ...lesson.data, level: entry.level }} exercises={exercises.data as Exercise[]} accent={profile.accent} resuming={entry.in_progress} grammarTopics={(topics.data ?? []).map((g) => g.slug)} />
}
