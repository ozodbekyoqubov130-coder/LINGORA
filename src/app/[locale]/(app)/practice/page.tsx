import { BookOpen, FileText, GraduationCap, Headphones, MessagesSquare, Mic, PenLine, Smile } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { languageModel } from '@/ai'
import { Link } from '@/i18n/navigation'
import { requireLearner } from '@/lib/supabase'

export async function generateMetadata() {
  return { title: (await getTranslations('hub'))('title') }
}

const ITEMS = [
  { href: '/grammar', key: 'grammar', icon: BookOpen },
  { href: '/reading', key: 'reading', icon: FileText },
  { href: '/listening', key: 'listening', icon: Headphones },
  { href: '/speaking', key: 'speaking', icon: Mic },
  { href: '/talk', key: 'talk', icon: Smile },
  { href: '/ielts', key: 'ielts', icon: GraduationCap },
  { href: '/tutor', key: 'tutor', icon: MessagesSquare, ai: true },
  { href: '/writing', key: 'writing', icon: PenLine, ai: true },
] as const

export default async function PracticePage() {
  await requireLearner()
  const t = await getTranslations('hub')
  const ai = !!languageModel()
  return (
    <div className="grid gap-5">
      <div className="grid gap-2 pb-1"><h1 className="text-3xl sm:text-4xl">{t('title')}</h1><p className="text-lg text-ink-soft">{t('lead')}</p></div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.filter((i) => ai || !('ai' in i)).map(({ href, key, icon: Icon, ...i }) => (
          <li key={key}><Link href={href} className="flex h-full gap-4 rounded-card border border-line bg-surface p-5 shadow-card transition-colors hover:border-brand">
            <span className="grid size-12 shrink-0 place-items-center rounded-control bg-brand-tint text-brand-strong"><Icon aria-hidden className="size-6" /></span>
            <span className="grid content-start gap-1"><span className="font-display text-lg font-semibold">{t(`${key}.title`)}</span><span className="text-ink-soft">{t(`${key}.lead`)}</span>{'ai' in i && <span className="text-sm text-ink-soft">{t('adults')}</span>}</span>
          </Link></li>
        ))}
      </ul>
    </div>
  )
}
