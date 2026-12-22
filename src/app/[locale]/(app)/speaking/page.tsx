import { getFormatter, getTranslations } from 'next-intl/server'
import { SpeakingStudio } from '@/components/speaking-studio'
import { Card, buttonClass } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getSpeaking } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('speaking'))('title') }
}

export default async function SpeakingPage() {
  const [{ profile, level }, history, t, f] = await Promise.all([requireLearner(), getSpeaking(), getTranslations(), getFormatter()])
  return (
    <div className="grid gap-5">
      <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('speaking.title')}</h1><p className="max-w-2xl text-lg text-ink-soft">{t('speaking.lead')}</p></div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <SpeakingStudio level={level} accent={profile.accent} />
        <div className="grid gap-5">
          <Card className="grid justify-items-start gap-3"><h2 className="text-lg">{t('talk.title')}</h2><p className="text-ink-soft">{t('talk.cardLead')}</p><Link href="/talk" className={buttonClass('secondary')}>{t('talk.start')}</Link></Card>
          <Card className="grid gap-2"><h2 className="text-lg">{t('speaking.history')}</h2>
            {history.length ? <ul className="divide-y divide-line">{history.map((x) => (
              <li key={x.id} className="flex justify-between gap-3 py-2.5"><span>{t(`speaking.kinds.${x.kind}`)}<span className="block text-sm text-ink-soft">{f.dateTime(new Date(x.created_at), { day: 'numeric', month: 'long', timeZone: profile.timezone })}</span></span>
                <span className="shrink-0 text-end">{x.target ? t('speaking.short', { n: x.matched!, total: x.target }) : t('writing.words', { n: x.words })}</span></li>
            ))}</ul> : <p className="text-ink-soft">{t('speaking.none')}</p>}
          </Card>
        </div>
      </div>
    </div>
  )
}
