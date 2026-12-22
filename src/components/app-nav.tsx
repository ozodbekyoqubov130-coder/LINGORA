'use client'
import { BookOpen, CalendarDays, House, Layers, MessagesSquare, PenLine, Route } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'

const ITEMS = [
  { href: '/dashboard', key: 'home', icon: House },
  { href: '/learn', key: 'learn', icon: Route },
  { href: '/words', key: 'words', icon: Layers },
  { href: '/grammar', key: 'grammar', icon: BookOpen },
  { href: '/tutor', key: 'tutor', icon: MessagesSquare, ai: true },
  { href: '/writing', key: 'writing', icon: PenLine, ai: true, wide: true },
  { href: '/plan', key: 'plan', icon: CalendarDays },
] as const satisfies { href: string; key: string; icon: unknown; ai?: boolean; wide?: boolean }[]

/** `ai` is false when no AI provider is configured: the tutor and writing lab are then left out.
 *  Phones show five items; the rest are linked from the dashboard and the tutor page. */
export function AppNav({ placement, ai }: { placement: 'top' | 'bottom'; ai: boolean }) {
  const t = useTranslations('nav')
  const path = usePathname()
  const top = placement === 'top'
  const items = ITEMS.filter((i) => ai || !('ai' in i)).filter((i) => top || !ai || !('wide' in i || i.key === 'plan'))
  return (
    <nav aria-label={t('main')} className={top ? 'hidden gap-0.5 lg:flex' : 'fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden'}>
      {items.map(({ href, key, icon: Icon, ...i }) => {
        const active = path === href || path.startsWith(`${href}/`)
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined}
            className={`${top ? `min-h-11 items-center gap-2 rounded-control px-3 ${ai && ('wide' in i || key === 'plan') ? 'hidden xl:flex' : 'flex'}` : 'flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs'} font-medium ${active ? `text-brand-strong ${top ? 'bg-brand-tint' : ''}` : 'text-ink-soft hover:text-ink'}`}>
            <Icon aria-hidden className={top ? 'size-4.5' : 'size-5.5'} />{t(key)}
          </Link>
        )
      })}
    </nav>
  )
}
