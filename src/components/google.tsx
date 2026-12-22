import { getTranslations } from 'next-intl/server'
import { signInWithGoogle } from '@/actions/auth'
import { googleEnabled } from '@/lib/env'
import { buttonClass } from './ui'

/** Rendered only when the Google provider has been switched on for this deployment. */
export async function Google() {
  if (!googleEnabled) return null
  const t = await getTranslations('auth')
  return (
    <form action={signInWithGoogle} className="grid gap-4">
      <p className="flex items-center gap-3 text-ink-soft before:h-px before:grow before:bg-line after:h-px after:grow after:bg-line">{t('orWord')}</p>
      <button className={buttonClass('secondary')}>{t('google')}</button>
    </form>
  )
}
