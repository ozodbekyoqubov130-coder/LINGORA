import { LogOut } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { signOut } from '@/actions/auth'
import { AppNav } from '@/components/app-nav'
import { LocaleSwitch, ThemeToggle } from '@/components/chrome'
import { Logo } from '@/components/mosaic'
import { Link } from '@/i18n/navigation'
import { requireLearner } from '@/lib/supabase'

export const metadata = { robots: { index: false } }

export default async function AppLayout({ children }: LayoutProps<'/[locale]'>) {
  await requireLearner()
  const t = await getTranslations('nav')
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-4 sm:px-6">
          <Link href="/dashboard" className="mr-auto md:mr-6"><Logo /></Link>
          <AppNav placement="top" />
          <div className="flex items-center gap-1 md:ml-auto">
            <LocaleSwitch /><ThemeToggle />
            <form action={signOut}><button aria-label={t('logout')} title={t('logout')} className="grid size-11 place-items-center rounded-control hover:bg-brand-tint"><LogOut aria-hidden className="size-5" /></button></form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-16 md:pt-10">{children}</main>
      <AppNav placement="bottom" />
    </>
  )
}
