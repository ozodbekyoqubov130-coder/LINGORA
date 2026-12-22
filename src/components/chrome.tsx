'use client'
import { Moon, Sun } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { usePathname, useRouter } from '@/i18n/navigation'
import { routing, type Locale } from '@/i18n/routing'

export function ThemeToggle() {
  const t = useTranslations('nav')
  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* private mode: the choice lasts for this page only */ }
  }
  return (
    <button type="button" onClick={toggle} aria-label={t('theme')} title={t('theme')} className="grid size-11 place-items-center rounded-control hover:bg-brand-tint">
      <Moon aria-hidden className="size-5 dark:hidden" /><Sun aria-hidden className="hidden size-5 dark:block" />
    </button>
  )
}

const NAMES: Record<Locale, string> = { uz: 'Oʻzbekcha', en: 'English', ru: 'Русский' }

export function LocaleSwitch() {
  const t = useTranslations('nav')
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const [pending, start] = useTransition()
  return (
    <select aria-label={t('language')} value={locale} disabled={pending}
      onChange={(e) => { const next = e.target.value as Locale; start(() => router.replace(pathname, { locale: next })) }}
      className="h-11 rounded-control border border-line bg-surface px-2 text-sm font-medium text-ink">
      {routing.locales.map((l) => <option key={l} value={l} lang={l}>{NAMES[l]}</option>)}
    </select>
  )
}
