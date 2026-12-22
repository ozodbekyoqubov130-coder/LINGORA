import { getTranslations } from 'next-intl/server'
import { PaperList } from '@/components/paper-list'
import { buttonClass, Card, Notice } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getPapers } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('ielts'))('title') }
}

const ORDER = ['listening', 'reading', 'writing'] as const
const SKILLS = [...ORDER, 'speaking'] as const
const PRACTICE = { listening: '/listening', reading: '/reading', writing: '/writing', speaking: '/talk' } as const

export default async function IeltsPage() {
  const [, all, t] = await Promise.all([requireLearner(), getPapers(), getTranslations('ielts')])
  const exam = ORDER.flatMap((k) => all.filter((p) => p.exam && p.kind === k))
  return (
    <div className="grid gap-5">
      <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('title')}</h1><p className="max-w-2xl text-lg text-ink-soft">{t('lead')}</p></div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="grid gap-5">
          <section className="grid gap-4"><div className="grid gap-1"><h2 className="text-xl">{t('mock')}</h2><p className="text-ink-soft">{t('mockLead')}</p></div>
            <PaperList papers={exam} />
            <Card className="flex flex-wrap items-center justify-between gap-4"><div><h3 className="font-display text-lg font-semibold">{t('speaking')}</h3><p className="text-ink-soft">{t('speakingLead')}</p></div><Link href="/talk" className={buttonClass('secondary')}>{t('toMax')}</Link></Card>
          </section>
          <Notice>{t('honest')}</Notice>
        </div>
        <Card className="grid gap-5">
          <h2 className="text-xl">{t('format')}</h2>
          {SKILLS.map((k) => (
            <section key={k} className="grid gap-1.5 border-t border-line pt-4"><h3 className="font-semibold">{t(`${k}Name`)}</h3><p>{t(`${k}Format`)}</p><p className="text-ink-soft">{t(`${k}Tip`)}</p>
              <Link href={PRACTICE[k]} className="justify-self-start font-medium text-brand-strong underline underline-offset-4">{t(`${k}Go`)}</Link></section>
          ))}
          <p className="text-sm text-ink-soft">{t('check')}</p>
        </Card>
      </div>
    </div>
  )
}
