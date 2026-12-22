import { Check, Minus, X } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { languageModel } from '@/ai'
import { taskText } from '@/ai/writing-tasks'
import { SaveWord } from '@/components/ai-parts'
import { ExamFeedback } from '@/components/exam-feedback'
import { Mosaic } from '@/components/mosaic'
import { DataTable, PaperText, Script } from '@/components/paper-parts'
import { Bar, buttonClass, Card, Notice } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { getPaperResult, getPapers, getWritings } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('papers'))('results') }
}

const NEXT = { listening: 'reading', reading: 'writing', writing: null } as const
const CHECKS = ['check1', 'check2', 'check3', 'check4', 'check5'] as const
const count = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

export default async function PaperResultPage({ params }: PageProps<'/[locale]/paper-result/[id]'>) {
  const id = (await params).id
  if (!z.uuid().safeParse(id).success) notFound()
  const [{ profile }, r, t, locale] = await Promise.all([requireLearner(), getPaperResult(id), getTranslations(), getLocale()])
  if (!r) notFound()
  const writing = r.kind === 'writing', back = r.exam ? '/ielts' : (`/${r.kind}` as '/reading')
  const left = writing && languageModel() && profile.ai_consent_at ? (await getWritings()).left : null
  const next = r.exam && NEXT[r.kind] ? (await getPapers()).find((p) => p.exam && p.kind === NEXT[r.kind]) : undefined
  const words = r.parts.flatMap((p) => p.words ?? [])
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      {!writing && <div className="overflow-hidden rounded-card bg-night"><Mosaic cols={Math.min(r.total!, 20)} rows={Math.ceil(r.total! / 20)} lit={r.correct!} className="block w-full text-[#8fa6ff]" /></div>}
      <div className="grid gap-2">
        <h1 className="text-3xl sm:text-4xl">{writing ? t('papers.handedInTitle') : t('papers.score', { n: r.correct!, total: r.total! })}</h1>
        <p className="text-lg text-ink-soft"><span lang="en">{r.title}</span> · {t('common.minutes', { n: Math.max(1, Math.min(r.minutes * (r.exam ? 1 : 3), Math.round(r.seconds / 60))) })}</p>
      </div>
      {r.xp > 0 && <span className="justify-self-start rounded-full bg-gold-tint px-4 py-1.5 font-display text-lg font-bold text-gold-ink">+{t('common.xp', { n: r.xp })}</span>}
      {r.exam && <Notice>{t(writing ? 'papers.noWritingScore' : 'papers.noBand')}</Notice>}

      {!writing && r.parts.length > 1 && (
        <Card className="grid gap-4"><h2 className="text-lg">{t('papers.byPart')}</h2><ul className="grid gap-3.5">{r.parts.map((p, i) => {
          const q = r.questions.filter((x) => x.part === i + 1), good = q.filter((x) => x.correct).length
          return <li key={i} className="grid gap-1.5"><p className="flex justify-between gap-3"><span className="font-medium">{t('papers.part', { n: i + 1 })}</span><span>{good}/{q.length}</span></p><Bar value={good / q.length} label={t('papers.part', { n: i + 1 })} /></li>
        })}</ul></Card>
      )}
      {!writing && (
        <Card><h2 className="mb-2 text-lg">{t('practice.answers')}</h2>
          <ol className="divide-y divide-line">{r.questions.map((q) => {
            const Icon = q.correct ? Check : q.given ? X : Minus
            return (
              <li key={q.id} className="grid grid-cols-[1.5rem_1fr] gap-3 py-3.5">
                <Icon aria-label={t(q.correct ? 'lesson.right' : q.given ? 'lesson.wrong' : 'papers.noAnswer')} className={`mt-0.5 size-5 ${q.correct ? 'text-(--right)' : q.given ? 'text-wrong' : 'text-ink-soft'}`} />
                <div className="grid gap-1"><p lang="en"><strong>{q.number}.</strong> {q.prompt.replace('___', '…')}</p>
                  <p lang="en" className="font-semibold">{q.answer}</p>
                  {!q.correct && q.given && <p className="text-ink-soft">{t('practice.youWrote')} <span lang="en">{q.given}</span></p>}
                  {q.evidence ? <blockquote lang="en" className="border-l-4 border-line pl-3 text-ink-soft">{q.evidence}</blockquote> : <p className="text-ink-soft">{t('papers.notSaid')}</p>}</div>
              </li>
            )
          })}</ol>
        </Card>
      )}
      {!writing && r.parts.map((p, i) => (
        <details key={i} className="rounded-card border border-line bg-surface p-5 shadow-card"><summary className="cursor-pointer font-display text-lg font-semibold">{t(r.kind === 'listening' ? 'papers.script' : 'papers.text')}{r.parts.length > 1 && ` ${i + 1}`}</summary><div className="pt-4">{p.lines ? <Script part={p} /> : <PaperText part={p} />}</div></details>
      ))}
      {words.length > 0 && (
        <Card className="grid gap-3"><h2 className="text-lg">{t('papers.words')}</h2><ul className="divide-y divide-line">{words.map((w) => (
          <li key={w.term} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p><strong lang="en">{w.term}</strong>: {locale === 'ru' ? w.ru : w.uz}</p><p lang="en" className="text-ink-soft">{w.example}</p></div><SaveWord term={w.term} meaning={locale === 'ru' ? w.ru : w.uz} example={w.example} /></li>
        ))}</ul></Card>
      )}

      {writing && r.parts.map((p, i) => {
        const body = r.answers?.[i + 1] ?? ''
        return (
          <Card key={i} className="grid gap-4"><h2 className="text-lg">{t('papers.task', { n: i + 1 })}</h2><p lang="en">{p.task}</p>{p.table && <DataTable table={p.table} />}
            {body.trim() ? <p lang="en" className="whitespace-pre-wrap rounded-control bg-sunken px-4 py-3 leading-relaxed">{body}</p> : <p className="text-ink-soft">{t('papers.noAnswer')}</p>}
            <p className="text-ink-soft">{t('writing.count', { n: count(body), aim: p.aim! })}</p>
            {left !== null && count(body) >= 5 && <ExamFeedback category={p.category!} task={taskText({ text: p.task!, from: 'B2', table: p.table })} body={body} left={left} />}</Card>
        )
      })}
      {writing && <Card className="grid gap-3"><h2 className="text-lg">{t('papers.checkTitle')}</h2><ul className="grid list-disc gap-2 pl-5">{CHECKS.map((c) => <li key={c}>{t(`papers.${c}`)}</li>)}</ul></Card>}

      <div className="flex flex-wrap gap-3">
        {next && <Link href={`/paper/${next.slug}`} className={buttonClass('primary')}>{t('papers.nextPaper', { skill: t(`skills.${next.kind}`) })}</Link>}
        {r.exam && writing && <Link href="/talk" className={buttonClass('primary')}>{t('ielts.toMax')}</Link>}
        <Link href={`/paper/${r.slug}`} className={buttonClass('secondary')}>{t('papers.again')}</Link>
        <Link href={back} className={buttonClass('secondary')}>{t('common.back')}</Link>
      </div>
    </div>
  )
}
