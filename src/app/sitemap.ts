import type { MetadataRoute } from 'next'
import { routing } from '@/i18n/routing'
import { siteUrl } from '@/lib/env'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/privacy', '/terms'].flatMap((path) => {
    const languages = Object.fromEntries(routing.locales.map((l) => [l, `${siteUrl}/${l}${path}`]))
    return routing.locales.map((l) => ({ url: `${siteUrl}/${l}${path}`, alternates: { languages } }))
  })
}
