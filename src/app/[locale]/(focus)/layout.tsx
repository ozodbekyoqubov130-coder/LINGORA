import { Texts } from '@/components/texts'

export const metadata = { robots: { index: false } }
export default function FocusLayout({ children }: LayoutProps<'/[locale]'>) {
  return <Texts><main id="main" className="mx-auto min-h-dvh w-full max-w-2xl px-4 pb-16 pt-5 sm:px-6">{children}</main></Texts>
}
