import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import type { ReactNode } from 'react'
import { learnerMessages } from '@/i18n/client'

/** Gives browser components on signed-in pages the texts they need. */
export async function Texts({ admin, children }: { admin?: boolean; children: ReactNode }) {
  const m = await getMessages()
  return <NextIntlClientProvider messages={{ ...learnerMessages(m), ...(admin && { admin: m.admin }) }}>{children}</NextIntlClientProvider>
}
