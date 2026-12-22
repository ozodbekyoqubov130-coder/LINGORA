import { ArrowRight, Check, Minus, TriangleAlert } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { markText } from '@/ai/text'
import { ASPECTS, CRITERIA, type Feedback } from '@/ai/writing'
import { Link } from '@/i18n/navigation'
import { AiNote, GapExercises } from './ai-parts'
import { Card } from './ui'

const TONE = { strong: ['text-(--right)', Check], fair: ['text-ink-soft', Minus], work: ['text-wrong', TriangleAlert] } as const

export function FeedbackView({ body, feedback: f, exam }: { body: string; feedback: Feedback; exam: boolean }) {
  const t = useTranslations()
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Card className="grid gap-4"><p className="text-lg">{f.summary}</p><AiNote>{f.bands ? null : t('ai.noLevel')}</AiNote></Card>
      {f.bands ? (
        <Card className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg">{t('writing.bandTitle')}</h2><p className="font-display text-4xl font-bold">{f.bands.overall.toFixed(1)}</p></div>
          <p className="rounded-control bg-gold-tint px-4 py-3 text-gold-ink">{t('writing.bandNote')}</p>
          <dl className="divide-y divide-line">{CRITERIA.map((c) => <div key={c} className="grid gap-1 py-3 first:pt-0 last:pb-0"><dt className="flex justify-between gap-3 font-semibold"><span>{t(`writing.criteria.${c}`)}</span><span>{f.bands![c].band.toFixed(1)}</span></dt><dd className="text-ink-soft">{f.bands![c].why}</dd></div>)}</dl>
        </Card>
      ) : exam && f.assessable && <Card><p>{t('writing.bandShort')}</p></Card>}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="grid content-start gap-3"><h2 className="text-lg">{t('writing.original')}</h2>
          <p lang="en" className="whitespace-pre-wrap break-words leading-relaxed">{markText(body, f.corrections.map((c) => c.quote)).map((x, i) => (x.n ? <mark key={i} className="rounded bg-wrong-tint px-0.5 text-ink underline decoration-wrong decoration-2 underline-offset-4">{x.text}<sup className="ml-0.5 font-semibold text-wrong">{x.n}</sup></mark> : <span key={i}>{x.text}</span>))}</p></Card>
        {f.assessable && <Card className="grid content-start gap-3"><h2 className="text-lg">{t('writing.corrected')}</h2><p lang="en" className="whitespace-pre-wrap break-words leading-relaxed">{f.corrected}</p></Card>}
      </div>
      {f.assessable && <>
        <Card className="grid gap-3"><h2 className="text-lg">{t('writing.corrections')}</h2>
          {f.corrections.length ? <ol className="divide-y divide-line">{f.corrections.map((c, i) => (
            <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-1 py-3 first:pt-0 last:pb-0"><span className="font-semibold text-wrong">{i + 1}</span><div className="grid gap-1">
              <p lang="en" className="flex flex-wrap items-center gap-x-2"><del>{c.quote}</del><ArrowRight aria-hidden className="size-4 text-ink-soft" /><ins className="font-semibold no-underline">{c.corrected}</ins></p>
              <p className="text-ink-soft">{t(`writing.kinds.${c.kind}`)}. {c.why} {c.topic !== 'other' && <Link href={`/grammar/${c.topic}`} className="font-medium text-brand-strong underline underline-offset-4">{t(`topics.${c.topic}`)}</Link>}</p></div></li>
          ))}</ol> : <p className="text-ink-soft">{t('writing.noCorrections')}</p>}</Card>
        <Card className="grid gap-3"><h2 className="text-lg">{t('writing.aspectsTitle')}</h2>
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{ASPECTS.map((a) => { const [tone, Icon] = TONE[f.aspects[a].rating]; return (
            <div key={a} className="grid content-start gap-1"><dt className="flex flex-wrap items-center justify-between gap-x-3"><span className="font-semibold">{t(`writing.aspects.${a}`)}</span><span className={`flex items-center gap-1.5 font-medium ${tone}`}><Icon aria-hidden className="size-4.5" />{t(`writing.ratings.${f.aspects[a].rating}`)}</span></dt><dd className="text-ink-soft">{f.aspects[a].note}</dd></div>) })}</dl></Card>
        {f.vocabulary.length > 0 && <Card className="grid gap-3"><h2 className="text-lg">{t('writing.vocabulary')}</h2><ul className="divide-y divide-line">{f.vocabulary.map((v, i) => <li key={i} className="grid gap-1 py-3 first:pt-0 last:pb-0"><p lang="en" className="flex flex-wrap items-center gap-x-2">{v.from}<ArrowRight aria-label="→" className="size-4 text-ink-soft" /><strong>{v.to}</strong></p><p className="text-ink-soft">{v.why}</p></li>)}</ul></Card>}
        <Card className="grid gap-3"><h2 className="text-lg">{t('writing.rewrite')}</h2><p className="text-ink-soft">{t('writing.rewriteLead')}</p><p lang="en" className="whitespace-pre-wrap break-words leading-relaxed">{f.rewrite}</p></Card>
        <GapExercises items={f.exercises} />
      </>}
    </div>
  )
}
