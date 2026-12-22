import { useTranslations } from 'next-intl'
import { Star } from '@/components/mosaic'
import { buttonClass } from '@/components/ui'
import { Link } from '@/i18n/navigation'

export default function NotFound() {
  const t = useTranslations('errors')
  return (
    <main id="main" className="mx-auto grid min-h-dvh max-w-md place-content-center justify-items-start gap-4 p-6">
      <Star filled={false} className="size-14 text-brand" />
      <h1 className="text-3xl">{t('notFoundTitle')}</h1>
      <p className="text-ink-soft">{t('notFoundLead')}</p>
      <Link href="/" className={buttonClass()}>{t('goHome')}</Link>
    </main>
  )
}
