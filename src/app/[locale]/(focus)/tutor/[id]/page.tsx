import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { languageModel } from '@/ai'
import { DeleteWork } from '@/components/ai-parts'
import { Bubble, ConversationView } from '@/components/conversation'
import { FocusHeader } from '@/components/focus-header'
import { ReportView } from '@/components/report-view'
import { buttonClass, Notice } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getConversation } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('tutor'))('title') }
}

export default async function ConversationPage({ params }: PageProps<'/[locale]/tutor/[id]'>) {
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const [{ profile }, c, t] = await Promise.all([requireLearner(), getConversation(id), getTranslations()])
  if (!c) notFound()
  return (
    <>
      <FocusHeader href="/tutor" exit={t('tutor.exit')} total={0} />
      <div className="grid gap-6">
        <div className="grid gap-1"><h1 className="text-3xl">{c.report ? t('tutor.reportTitle') : t(`tutor.scenarios.${c.scenario}`)}</h1><p className="text-ink-soft">{c.report ? t(`tutor.scenarios.${c.scenario}`) : t(`tutor.modes.${c.mode}`)} · {c.level}</p></div>
        {c.report ? (
          <>
            <ReportView report={c.report} />
            <details className="rounded-card border border-line bg-surface p-5"><summary className="min-h-8 cursor-pointer font-semibold">{t('tutor.transcript')}</summary><ol className="mt-4 grid gap-4">{c.messages.map((m, i) => <Bubble key={i} role={m.role} body={m.body} accent={profile.accent} />)}</ol></details>
            <Link href="/tutor" className={buttonClass('primary', 'justify-self-start')}>{t('tutor.another')}</Link>
          </>
        ) : languageModel() ? <ConversationView conversation={c} accent={profile.accent} /> : <Notice>{t('errors.aiOff')}</Notice>}
        <DeleteWork table="conversations" id={c.id} back="/tutor" />
      </div>
    </>
  )
}
