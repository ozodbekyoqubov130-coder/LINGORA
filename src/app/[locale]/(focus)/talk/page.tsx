import { getTranslations } from 'next-intl/server'
import { Talk } from '@/components/talk'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('talk'))('title') }
}

export default async function TalkPage() {
  const { profile } = await requireLearner()
  return <Talk accent={profile.accent} smart={!!process.env.GEMINI_API_KEY} />
}
