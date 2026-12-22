import { getLocale, getTranslations } from 'next-intl/server'
import { Check } from 'lucide-react'
import { Star } from '@/components/mosaic'
import { Link } from '@/i18n/navigation'
import { getGrammar } from '@/lib/data'
import { requireLearner } from '@/lib/supabase'
import { LEVELS } from '@/lib/types'

export async function generateMetadata() {
  return { title: (await getTranslations('grammar'))('title') }
}

export default async function GrammarPage() {
  const [{ level }, topics, t, locale] = await Promise.all([requireLearner(), getGrammar(), getTranslations(), getLocale()])
  return (
    <div className="mx-auto grid max-w-3xl gap-8">
      <div className="grid gap-2"><h1 className="text-3xl sm:text-4xl">{t('grammar.title')}</h1><p className="text-lg text-ink-soft">{t('grammar.lead')}</p></div>
      {LEVELS.filter((lv) => topics.some((g) => g.level === lv)).map((lv) => (
        <section key={lv} aria-labelledby={`g-${lv}`} className={`rounded-card border bg-surface p-5 sm:p-6 ${lv === level ? 'border-2 border-brand shadow-card' : 'border-line'}`}>
          <h2 id={`g-${lv}`} className="mb-2 text-xl">{lv} · {t(`levels.${lv}`)}</h2>
          <ul className="divide-y divide-line">{topics.filter((g) => g.level === lv).map((g) => (
            <li key={g.slug}>
              <Link href={`/grammar/${g.slug}`} className="flex min-h-14 items-center gap-4 py-2 hover:text-brand-strong">
                <Star filled={g.checked} className={`size-10 shrink-0 ${g.checked ? 'text-tile' : 'text-line'}`}>{g.checked && <Check aria-hidden className="size-4 text-white" />}</Star>
                <span className="grid"><span className="font-display text-lg font-semibold">{g.title[locale]}</span>
                  <span className="text-ink-soft">{g.checked && `${t('grammar.checked')} · `}{g.answered ? t('grammar.recent', { p: Math.round((g.recent_accuracy ?? 0) * 100), n: Math.min(10, g.answered) }) : t('grammar.notTried')}</span></span>
              </Link>
            </li>
          ))}</ul>
        </section>
      ))}
    </div>
  )
}
