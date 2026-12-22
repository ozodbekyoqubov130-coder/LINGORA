import '@fontsource-variable/geologica'
import '@fontsource-variable/onest'
import '../globals.css'
import type { Metadata, Viewport } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { openMessages } from '@/i18n/client'
import { routing } from '@/i18n/routing'
import { siteUrl } from '@/lib/env'

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'meta' })
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t('title'), template: '%s · Lingora' },
    description: t('description'),
    openGraph: { siteName: 'Lingora', type: 'website', locale, title: t('title'), description: t('description') },
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
    twitter: { card: 'summary_large_image' },
  }
}
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f3f5fb' }, { media: '(prefers-color-scheme: dark)', color: '#080d24' }] }

// Runs before first paint so the saved theme never flashes.
const THEME = `try{var t=localStorage.getItem('theme')}catch(e){}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')`

export default async function RootLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations('nav')
  return (
    <html lang={locale} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only z-50 rounded-control bg-surface px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:left-3 focus:top-3">{t('skip')}</a>
        <NextIntlClientProvider messages={openMessages(await getMessages())}>{children}</NextIntlClientProvider>
      </body>
    </html>
  )
}
