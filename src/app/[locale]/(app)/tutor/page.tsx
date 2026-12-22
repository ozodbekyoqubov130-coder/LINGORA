import { getFormatter, getTranslations } from 'next-intl/server'
import { languageModel } from '@/ai'
import { SCENARIO_KEYS } from '@/ai/scenarios'
import { AiConsent, RecurringTopics } from '@/components/ai-parts'
import { TutorStart } from '@/components/tutor-start'
import { buttonClass, Card, Notice } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getTutor } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('tutor'))('title') }
}

export default async function TutorPage() {
  const [{ profile, level }, d, t, f] = await Promise.all([requireLearner(), getTutor(), getTranslations(), getFormatter()])
  const ai = languageModel()
  return (
    <div className="grid gap-5">
      <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('tutor.title')}</h1><p className="max-w-2xl text-lg text-ink-soft">{t('tutor.lead', { level })}</p></div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        {!ai ? <Notice>{t('errors.aiOff')}</Notice> : d.consent ? <TutorStart scenarios={SCENARIO_KEYS} left={d.left} /> : <AiConsent provider={ai.provider} />}
        <div className="grid gap-5">
          {ai && <Card className="grid gap-3"><h2 className="text-lg">{t('writing.title')}</h2><p className="text-ink-soft">{t('writing.short')}</p><Link href="/writing" className={buttonClass('secondary', 'justify-self-start')}>{t('writing.open')}</Link></Card>}
          <RecurringTopics items={d.recurring} />
          {d.conversations.length > 0 && (
            <Card className="grid gap-2"><h2 className="text-lg">{t('tutor.past')}</h2>
              <ul className="divide-y divide-line">{d.conversations.map((c) => (
                <li key={c.id}><Link href={`/tutor/${c.id}`} className="grid min-h-14 content-center py-2 hover:text-brand-strong"><span className="font-medium">{t(`tutor.scenarios.${c.scenario}`)}</span>
                  <span className="text-sm text-ink-soft">{f.dateTime(new Date(c.started_at), { day: 'numeric', month: 'long', timeZone: profile.timezone })} · {t(c.ended ? 'tutor.reportReady' : 'tutor.open')}</span></Link></li>
              ))}</ul></Card>
          )}
        </div>
      </div>
    </div>
  )
}
