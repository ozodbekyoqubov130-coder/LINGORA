import { Texts } from '@/components/texts'

export const metadata = { robots: { index: false } }
/** Room for a text and its questions side by side. */
export default function WideLayout({ children }: LayoutProps<'/[locale]'>) {
  return <Texts><main id="main" className="mx-auto min-h-dvh w-full max-w-6xl px-4 pb-32 pt-5 sm:px-6">{children}</main></Texts>
}
