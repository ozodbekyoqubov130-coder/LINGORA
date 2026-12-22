import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import { LocaleSwitch, ThemeToggle } from '@/components/chrome'
import { Logo, Star } from '@/components/mosaic'
import { TryIt } from '@/components/try-it'
import { buttonClass } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { LEVELS } from '@/lib/types'

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params
  return { alternates: { canonical: `/${locale}`, languages: { uz: '/uz', en: '/en', ru: '/ru', 'x-default': '/uz' } } }
}

const ROADMAP = { now: ['now1', 'now2', 'now3', 'now4', 'now5', 'now6', 'now7', 'now8'], soon: ['soon1', 'soon2', 'soon3'] } as const

export default async function Landing({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  setRequestLocale(locale as Locale)
  const t = await getTranslations()
  const cta = <Link href="/signup" className={buttonClass('primary', 'min-h-14 px-7 text-lg')}>{t('landing.cta')}</Link>
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-4 sm:gap-2 sm:px-6">
        <Link href="/" className="mr-auto"><Logo /></Link>
        <LocaleSwitch /><ThemeToggle />
        <Link href="/login" className={buttonClass('secondary', 'max-sm:hidden')}>{t('nav.login')}</Link>
      </header>
      <main id="main">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-8 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-14">
          <div className="grid justify-items-start gap-6">
            <h1 className="text-[clamp(2.4rem,6vw,4.1rem)] font-bold leading-[1.04]">{t('landing.title').split(/(?<=\.) /).map((s) => <span key={s} className="block">{s} </span>)}</h1>
            <p className="max-w-[34rem] text-lg text-ink-soft">{t('landing.lead')}</p>
            <div className="flex flex-wrap items-center gap-3">{cta}<Link href="/login" className={buttonClass('quiet', 'sm:hidden')}>{t('nav.login')}</Link></div>
            <p className="text-ink-soft">{t('landing.ctaNote')}</p>
          </div>
          <TryIt />
        </section>

        <section className="border-y border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-3xl sm:text-4xl">{t('landing.loopTitle')}</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {([1, 2, 3] as const).map((n) => (
                <li key={n} className="grid content-start gap-3">
                  <Star className={`size-12 ${['text-brand', 'text-violet', 'text-tile'][n - 1]}`}><span className="font-display font-bold text-white">{n}</span></Star>
                  <h3 className="text-xl">{t(`landing.step${n}`)}</h3>
                  <p className="text-ink-soft">{t(`landing.step${n}d`)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl sm:text-4xl">{t('landing.pathTitle')}</h2>
          <p className="mt-3 text-lg text-ink-soft">{t('landing.pathLead')}</p>
          <ol className="mt-10 grid gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-7">
            {LEVELS.map((l) => (
              <li key={l} className="flex items-center gap-4 sm:grid sm:content-start sm:justify-items-start sm:gap-2">
                <Star className="size-16 text-brand"><span className="font-display text-lg font-bold text-white">{l}</span></Star>
                <span className="font-medium">{t(`levels.${l}`)}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-night text-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
            <div className="grid content-start gap-5">
              <h2 className="text-3xl sm:text-4xl">{t('landing.honestTitle')}</h2>
              <p className="max-w-[34rem] text-lg text-[#c3ccf3]">{t('landing.honestLead')}</p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              {(['now', 'soon'] as const).map((k) => (
                <div key={k} className="grid content-start gap-4">
                  <h3 className="text-lg">{t(`landing.${k}`)}</h3>
                  <ul className="grid gap-4 text-[#dfe5ff]">
                    {ROADMAP[k].map((key) => (
                      <li key={key} className="flex gap-3"><Star filled={k === 'now'} className={`mt-1 size-4 ${k === 'now' ? 'text-[#2cc0cc]' : 'text-[#8fa6ff]'}`} />{t(`landing.${key}`)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl justify-items-start gap-6 px-4 py-20 sm:px-6">
          <h2 className="text-3xl sm:text-5xl">{t('landing.finalTitle')}</h2>
          {cta}
        </section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-ink-soft sm:px-6"><Logo className="text-ink" /><p>{t('landing.footer')}</p><p className="flex gap-5"><Link href="/privacy" className="underline underline-offset-4">{t('settings.privacy')}</Link><Link href="/terms" className="underline underline-offset-4">{t('settings.terms')}</Link></p></div>
      </footer>
    </>
  )
}
