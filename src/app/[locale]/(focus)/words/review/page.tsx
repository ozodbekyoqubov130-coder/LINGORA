import { getLocale } from 'next-intl/server'
import { ReviewSession } from '@/components/review-session'
import { getReviewQueue } from '@/lib/data'
import { requireLearner, translationLang } from '@/lib/supabase'

export default async function ReviewPage() {
  const [{ profile }, queue, locale] = await Promise.all([requireLearner(), getReviewQueue(), getLocale()])
  return <ReviewSession initial={queue} lang={translationLang(locale, profile.native_language)} accent={profile.accent} />
}
