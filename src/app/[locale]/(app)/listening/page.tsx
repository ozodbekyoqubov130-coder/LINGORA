import { getTranslations } from 'next-intl/server'
import { PaperList } from '@/components/paper-list'
import { getPapers } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'
import { LEVELS } from '@/lib/types'

export async function generateMetadata() {
  return { title: (await getTranslations('papers'))('listeningTitle') }
}

export default async function ListeningPage() {
  const [{ level }, all, t] = await Promise.all([requireLearner(), getPapers(), getTranslations('papers')])
  // Closest to the learner's level first.
  const far = (l: (typeof LEVELS)[number]) => Math.abs(LEVELS.indexOf(l) - LEVELS.indexOf(level))
  const papers = all.filter((p) => p.kind === 'listening' && !p.exam).sort((a, b) => far(a.level) - far(b.level))
  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('listeningTitle')}</h1><p className="text-lg text-ink-soft">{t('listeningLead')}</p></div>
      <PaperList papers={papers} />
    </div>
  )
}
