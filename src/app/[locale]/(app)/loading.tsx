import { useTranslations } from 'next-intl'

export default function Loading() {
  const t = useTranslations('common')
  return <div role="status" aria-label={t('loading')} className="grid animate-pulse gap-5"><div className="h-10 w-2/3 rounded-control bg-line" /><div className="h-56 rounded-card bg-line" /><div className="grid gap-5 md:grid-cols-2"><div className="h-44 rounded-card bg-line" /><div className="h-44 rounded-card bg-line" /></div></div>
}
