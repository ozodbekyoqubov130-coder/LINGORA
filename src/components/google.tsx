import { getTranslations } from 'next-intl/server'
import { signInWithGoogle } from '@/actions/auth'
import { googleEnabled } from '@/lib/env'
import { InAppNotice } from './in-app-notice'
import { buttonClass } from './ui'

/** The quickest way in, so it comes first. Rendered only when the Google provider has been switched on for this deployment. */
export async function Google({ alone }: { alone?: boolean }) {
  if (!googleEnabled) return null
  const t = await getTranslations('auth')
  return (
    <>
      <InAppNotice />
      <form action={signInWithGoogle} className="grid gap-4">
        <button className={buttonClass('primary', 'min-h-14 text-lg')}>{t('google')}</button>
        {!alone && <p className="flex items-center gap-3 text-ink-soft before:h-px before:grow before:bg-line after:h-px after:grow after:bg-line">{t('orWord')}</p>}
      </form>
    </>
  )
}
