'use client'
import { CalendarDays, Dumbbell, House, Layers, Route } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'

// Five places, the same on phones and desktops. `also` lists pages reached from the practice hub.
const ITEMS = [
  { href: '/dashboard', key: 'home', icon: House, also: ['/missions', '/friends', '/progress'] },
  { href: '/learn', key: 'learn', icon: Route, also: [] },
  { href: '/words', key: 'words', icon: Layers, also: [] },
  { href: '/practice', key: 'practice', icon: Dumbbell, also: ['/grammar', '/reading', '/listening', '/ielts', '/paper-result', '/speaking', '/tutor', '/writing'] },
  { href: '/plan', key: 'plan', icon: CalendarDays, also: [] },
] as const

export function AppNav({ placement }: { placement: 'top' | 'bottom' }) {
  const t = useTranslations('nav')
  const path = usePathname()
  const top = placement === 'top'
  return (
    <nav aria-label={t('main')} className={top ? 'hidden gap-0.5 lg:flex' : 'fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden'}>
      {ITEMS.map(({ href, key, icon: Icon, also }) => {
        const active = [href, ...also].some((h) => path === h || path.startsWith(`${h}/`))
        return (
          <Link key={href} href={href} aria-current={path === href ? 'page' : active ? 'true' : undefined}
            className={`${top ? 'flex min-h-11 items-center gap-2 rounded-control px-3' : 'flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs'} font-medium ${active ? `text-brand-strong ${top ? 'bg-brand-tint' : ''}` : 'text-ink-soft hover:text-ink'}`}>
            <Icon aria-hidden className={top ? 'size-4.5' : 'size-5.5'} />{t(key)}
          </Link>
        )
      })}
    </nav>
  )
}
