import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { AuthForm } from '@/components/auth-form'
import { Google } from '@/components/google'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('auth'))('loginTitle'), robots: { index: true } }
}

export default async function Page({ searchParams }: PageProps<'/[locale]/login'>) {
  return <><AuthForm mode="login" linkProblem={(await searchParams).error === 'link'} /><Google /></>
}
