import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { Legal } from '@/components/legal'
import { routing } from '@/i18n/routing'
import { terms } from '../../../../../content/legal'

const pick = async (params: PageProps<'/[locale]/terms'>['params']) => { const { locale } = await params; const l = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale; setRequestLocale(l); return terms[l] }

export async function generateMetadata({ params }: PageProps<'/[locale]/terms'>) { return { title: (await pick(params)).title } }
export default async function Page({ params }: PageProps<'/[locale]/terms'>) { return <Legal text={await pick(params)} /> }
