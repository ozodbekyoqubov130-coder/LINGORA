import { createServerClient } from '@supabase/ssr'
import createMiddleware from 'next-intl/middleware'
import type { NextRequest } from 'next/server'
import { routing } from '@/i18n/routing'
import { cookieOptions, supabaseEnv } from '@/lib/env'

const intl = createMiddleware(routing)

// Picks the interface language and keeps the session cookie fresh. Access control is
// enforced in the pages and in the database, not here.
export async function proxy(request: NextRequest) {
  const env = supabaseEnv()
  if (!env || !request.cookies.getAll().some((c) => c.name.startsWith('sb-'))) return intl(request)

  const refreshed: { name: string; value: string; options: object }[] = []
  const supabase = createServerClient(env.url, env.key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const c of list) {
          request.cookies.set(c.name, c.value) // visible to the page rendered in this same request
          refreshed.push(c)
        }
      },
    },
  })
  await supabase.auth.getUser().catch(() => null)

  const response = intl(request)
  for (const c of refreshed) response.cookies.set(c.name, c.value, c.options)
  return response
}

export const config = { matcher: ['/((?!_next|auth/|api/|.*\\..*|opengraph-image|icon).*)'] }
