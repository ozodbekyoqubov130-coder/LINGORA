import { LogOut, Settings } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { signOut } from '@/actions/auth'
import { languageModel } from '@/ai'
import { AppNav } from '@/components/app-nav'
import { LocaleSwitch, ThemeToggle } from '@/components/chrome'
import { Logo } from '@/components/mosaic'
import { Link } from '@/i18n/navigation'
import { requireLearner } from '@/lib/supabase'

export const metadata = { robots: { index: false } }

export default async function AppLayout({ children }: LayoutProps<'/[locale]'>) {
  await requireLearner()
  const t = await getTranslations('nav')
  const ai = !!languageModel()
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-3 sm:px-6">
          <Link href="/dashboard" className="mr-auto lg:mr-6"><Logo compact /></Link>
          <AppNav placement="top" ai={ai} />
          <div className="flex items-center gap-1 lg:ml-auto">
            <LocaleSwitch /><ThemeToggle />
            <Link href="/settings" aria-label={t('settings')} title={t('settings')} className="grid size-11 place-items-center rounded-control hover:bg-brand-tint"><Settings aria-hidden className="size-5" /></Link>
            <form action={signOut}><button aria-label={t('logout')} title={t('logout')} className="grid size-11 place-items-center rounded-control hover:bg-brand-tint"><LogOut aria-hidden className="size-5" /></button></form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pt-10 lg:pb-16">{children}</main>
      <AppNav placement="bottom" ai={ai} />
    </>
  )
}
