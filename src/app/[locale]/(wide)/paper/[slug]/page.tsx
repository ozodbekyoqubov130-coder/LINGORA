import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { PaperPlayer } from '@/components/paper-player'
import { getPaper } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('ielts'))('title') }
}

export default async function PaperPage({ params }: PageProps<'/[locale]/paper/[slug]'>) {
  const [{ profile }, paper] = await Promise.all([requireLearner(), getPaper((await params).slug)])
  if (!paper) notFound()
  return <PaperPlayer paper={paper} accent={profile.accent} back={paper.exam ? '/ielts' : `/${paper.kind}`} />
}
