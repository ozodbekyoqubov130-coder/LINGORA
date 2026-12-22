import { getTranslations } from 'next-intl/server'
import { LocaleSwitch, ThemeToggle } from '@/components/chrome'
import { Logo, Mosaic } from '@/components/mosaic'
import { Notice } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { supabaseEnv } from '@/lib/env'

export default async function AuthLayout({ children }: LayoutProps<'/[locale]'>) {
  const t = await getTranslations('auth')
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_26rem] xl:grid-cols-[1fr_34rem]">
      <div className="flex flex-col">
        <header className="flex items-center gap-1 p-4 sm:px-8"><Link href="/" className="mr-auto"><Logo /></Link><LocaleSwitch /><ThemeToggle /></header>
        <main id="main" className="mx-auto grid w-full max-w-md grow content-center gap-6 px-4 py-10">
          {!supabaseEnv() && <Notice tone="error">{t('notConfigured')}</Notice>}
          {children}
        </main>
      </div>
      <div className="hidden overflow-hidden bg-night lg:block"><Mosaic cols={6} rows={12} lit={11} order={[7, 14, 21, 28, 35, 22, 27, 40, 45, 52, 59]} className="h-full min-h-dvh text-[#8fa6ff]" /></div>
    </div>
  )
}
