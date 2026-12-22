'use client'
import { useTranslations } from 'next-intl'
import { useSyncExternalStore } from 'react'
import { buttonClass } from './ui'

const never = () => () => {}
/** Browsers inside Instagram, Telegram and similar apps. Google refuses to sign people in there. */
export const isInApp = (ua: string) => /Instagram|FBAN|FBAV|FB_IAB|Telegram|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(ua)

export function InAppNotice() {
  const t = useTranslations('auth')
  const ua = useSyncExternalStore(never, () => navigator.userAgent, () => '')
  if (!isInApp(ua)) return null
  const { host, pathname } = window.location
  return (
    <div role="alert" className="grid gap-3 rounded-control bg-violet-tint px-4 py-3">
      <p>{t('inApp')}</p>
      {/android/i.test(ua) && <a className={buttonClass('secondary')} href={`intent://${host}${pathname}#Intent;scheme=https;package=com.android.chrome;end`}>{t('openChrome')}</a>}
    </div>
  )
}
