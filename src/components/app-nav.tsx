'use client'
import { CalendarDays, House, Route, Settings } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'

const ITEMS = [
  { href: '/dashboard', key: 'home', icon: House },
  { href: '/learn', key: 'learn', icon: Route },
  { href: '/plan', key: 'plan', icon: CalendarDays },
  { href: '/settings', key: 'settings', icon: Settings },
] as const

export function AppNav({ placement }: { placement: 'top' | 'bottom' }) {
  const t = useTranslations('nav')
  const path = usePathname()
  const top = placement === 'top'
  return (
    <nav aria-label={t('main')} className={top ? 'hidden gap-1 md:flex' : 'fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden'}>
      {ITEMS.map(({ href, key, icon: Icon }) => {
        const active = path === href || path.startsWith(`${href}/`)
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined}
            className={`${top ? 'flex min-h-11 items-center gap-2 rounded-control px-3.5' : 'flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs'} font-medium ${active ? `text-brand-strong ${top ? 'bg-brand-tint' : ''}` : 'text-ink-soft hover:text-ink'}`}>
            <Icon aria-hidden className={top ? 'size-4.5' : 'size-5.5'} />{t(key)}
          </Link>
        )
      })}
    </nav>
  )
}
