import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/env'

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/auth/', '/api/', '/*/missions', '/*/friends', '/*/admin', '/*/reading', '/*/listening', '/*/ielts', '/*/paper', '/*/talk', '/*/speaking', '/*/tutor', '/*/writing', '/*/dashboard', '/*/learn', '/*/words', '/*/grammar', '/*/practice', '/*/progress', '/*/plan', '/*/settings', '/*/onboarding', '/*/placement'] }, sitemap: `${siteUrl}/sitemap.xml` }
}
