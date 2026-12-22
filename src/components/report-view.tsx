import { Check, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { Report } from '@/ai/tutor'
import { Link } from '@/i18n/navigation'
import { AiNote, GapExercises, SaveWord } from './ai-parts'
import { Card } from './ui'

export function ReportView({ report: r }: { report: Report }) {
  const t = useTranslations()
  return (
    <div className="grid gap-5">
      <Card className="grid gap-4">
        <p className="text-lg">{r.summary}</p>
        {r.strengths.length > 0 && <ul className="grid gap-2">{r.strengths.map((s, i) => <li key={i} className="flex gap-2.5"><Check aria-hidden className="mt-0.5 size-5 shrink-0 text-(--right)" />{s}</li>)}</ul>}
        <AiNote>{t('ai.noLevel')}</AiNote>
      </Card>
      <Card className="grid gap-3">
        <h2 className="text-lg">{t('tutor.mistakes')}</h2>
        {r.mistakes.length ? <ol className="divide-y divide-line">{r.mistakes.map((m, i) => (
          <li key={i} className="grid gap-1.5 py-4 first:pt-0 last:pb-0">
            <p lang="en" className="flex gap-2.5"><X aria-label={t('lesson.wrong')} className="mt-0.5 size-5 shrink-0 text-wrong" />{m.quote}</p>
            <p lang="en" className="flex gap-2.5 font-semibold"><Check aria-label={t('lesson.right')} className="mt-0.5 size-5 shrink-0 text-(--right)" />{m.corrected}</p>
            <p className="pl-7.5 text-ink-soft">{m.why} {m.topic !== 'other' && <Link href={`/grammar/${m.topic}`} className="font-medium text-brand-strong underline underline-offset-4">{t(`topics.${m.topic}`)}</Link>}</p>
          </li>
        ))}</ol> : <p className="text-ink-soft">{t('tutor.noMistakes')}</p>}
      </Card>
      {r.vocabulary.length > 0 && (
        <Card className="grid gap-3">
          <h2 className="text-lg">{t('tutor.vocabulary')}</h2>
          <ul className="divide-y divide-line">{r.vocabulary.map((v) => (
            <li key={v.term} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><div className="min-w-0"><p><strong lang="en" className="text-lg">{v.term}</strong> · {v.meaning}</p><p lang="en" className="text-ink-soft">{v.example}</p></div><SaveWord {...v} /></li>
          ))}</ul>
        </Card>
      )}
      <Card className="grid gap-2"><h2 className="text-lg">{t('tutor.fluency')}</h2><p>{r.fluency}</p><p className="text-sm text-ink-soft">{t('tutor.fluencyNote')}</p></Card>
      <GapExercises items={r.exercises} />
    </div>
  )
}
