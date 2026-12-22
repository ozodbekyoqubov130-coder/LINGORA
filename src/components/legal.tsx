import { getTranslations } from 'next-intl/server'
import { LocaleSwitch, ThemeToggle } from '@/components/chrome'
import { Logo } from '@/components/mosaic'
import { Notice } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { contactEmail } from '@/lib/env'
import type { LegalText } from '../../content/legal'

export async function Legal({ text }: { text: LegalText }) {
  const t = await getTranslations('legal')
  return (
    <>
      <header className="mx-auto flex max-w-3xl items-center gap-1 p-4 sm:px-6"><Link href="/" className="mr-auto"><Logo /></Link><LocaleSwitch /><ThemeToggle /></header>
      <main id="main" className="mx-auto grid max-w-3xl gap-7 px-4 pb-16 pt-6 text-[1.0625rem] leading-relaxed sm:px-6">
        <div className="grid gap-3"><h1 className="text-3xl sm:text-4xl">{text.title}</h1><p className="text-lg text-ink-soft">{text.lead}</p></div>
        <Notice>{t('draft')}</Notice>
        {text.sections.map((s) => <section key={s.h} className="grid gap-2"><h2 className="text-xl">{s.h}</h2>{s.p.length > 2 ? <ul className="grid list-disc gap-1.5 pl-5">{s.p.map((p) => <li key={p}>{p}</li>)}</ul> : s.p.map((p) => <p key={p}>{p.replace('{contact}', contactEmail ?? t('noContact'))}</p>)}</section>)}
      </main>
    </>
  )
}
