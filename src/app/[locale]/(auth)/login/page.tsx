import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { AuthForm } from '@/components/auth-form'
import { Google } from '@/components/google'
import { Notice } from '@/components/ui'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('auth'))('loginTitle'), robots: { index: true } }
}

export default async function Page({ searchParams }: PageProps<'/[locale]/login'>) {
  const q = await searchParams
  return <>{q.deleted === '1' && <Notice tone="success">{(await getTranslations('auth'))('deleted')}</Notice>}<Google /><AuthForm mode="login" linkProblem={q.error === 'link'} /></>
}
