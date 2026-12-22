import { ArrowRight, Check, Clock } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import type { PaperSummary } from '@/lib/types'

export async function PaperList({ papers }: { papers: PaperSummary[] }) {
  const t = await getTranslations()
  return (
    <ul className="grid gap-3">{papers.map((p) => (
      <li key={p.slug} className="flex flex-wrap items-center gap-x-4 rounded-card border border-line bg-surface p-4 shadow-card transition-colors hover:border-brand sm:p-5">
        <Link href={`/paper/${p.slug}`} className="grid min-w-0 grow gap-1 py-1">
          <span lang="en" className="font-display text-lg font-semibold">{p.title}</span>
          <span className="flex flex-wrap items-center gap-x-3 text-ink-soft"><strong className="text-brand-strong">{p.level}</strong><span className="flex items-center gap-1.5"><Clock aria-hidden className="size-4" />{t('common.minutes', { n: p.minutes })}</span>{p.questions > 0 && <span>{t('papers.questions', { n: p.questions })}</span>}</span>
        </Link>
        {p.open ? <span className="font-medium text-brand-strong">{t('papers.unfinished')}</span>
          : p.last ? <Link href={`/paper-result/${p.last.id}`} className="flex min-h-11 items-center gap-1.5 font-medium text-(--right) underline underline-offset-4"><Check aria-hidden className="size-4.5" />{p.last.total ? `${p.last.correct}/${p.last.total}` : t('papers.handedIn')}</Link>
            : <ArrowRight aria-hidden className="size-5 text-ink-soft" />}
      </li>
    ))}</ul>
  )
}
