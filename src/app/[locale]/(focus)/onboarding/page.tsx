import { getLocale } from 'next-intl/server'
import { LocaleSwitch, ThemeToggle } from '@/components/chrome'
import { Logo } from '@/components/mosaic'
import { Onboarding } from '@/components/onboarding'
import { redirect } from '@/i18n/navigation'
import { requireLearner } from '@/lib/supabase'

export default async function Page() {
  const { profile } = await requireLearner('allow-new')
  if (profile.onboarded_at) redirect({ href: '/dashboard', locale: await getLocale() })
  return <><header className="mb-8 flex items-center gap-1"><Logo className="mr-auto" /><LocaleSwitch /><ThemeToggle /></header><Onboarding /></>
}
