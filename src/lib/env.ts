export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  return url && key ? { url, key } : null
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')
export const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || null
export const googleEnabled = process.env.NEXT_PUBLIC_AUTH_GOOGLE === 'true'
/** Without its own email service, Supabase sends confirmation emails only to the project's team, so sign-up is by Google alone. */
export const emailSignup = !googleEnabled || process.env.NEXT_PUBLIC_AUTH_EMAIL_SIGNUP === 'true'

// No browser code reads the session, so scripts never need access to it.
export const cookieOptions = { httpOnly: true, sameSite: 'lax' as const, secure: siteUrl.startsWith('https://'), path: '/' }
