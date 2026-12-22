import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { AuthForm } from '@/components/auth-form'
import { Google } from '@/components/google'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('auth'))('signupTitle'), robots: { index: true } }
}

export default function Page() { return <><AuthForm mode="signup" /><Google /></> }
