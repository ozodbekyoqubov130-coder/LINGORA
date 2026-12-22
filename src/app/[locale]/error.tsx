'use client'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations()
  return (
    <main id="main" className="mx-auto grid min-h-[70dvh] max-w-md place-content-center justify-items-start gap-4 p-6">
      <h1 className="text-3xl">{t('errors.crashTitle')}</h1>
      <p className="text-ink-soft">{t('errors.generic')}</p>
      <Button onClick={reset}>{t('common.retry')}</Button>
    </main>
  )
}
