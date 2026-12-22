import { NextResponse, type NextRequest } from 'next/server'
import { siteUrl } from '@/lib/env'
import { getSupabase } from '@/lib/supabase'

const TYPES = ['signup', 'recovery', 'email', 'email_change', 'invite', 'magiclink'] as const

// Landing point for email links and OAuth. `next` may only be a page of this app.
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams
  const wanted = q.get('next') ?? ''
  const next = /^\/(uz|en|ru)(\/[a-z-]+)*$/.test(wanted) ? wanted : '/uz/dashboard'
  const db = await getSupabase()
  const code = q.get('code')
  const token_hash = q.get('token_hash')
  const type = TYPES.find((t) => t === q.get('type'))

  let ok = false
  if (db && code) ok = !(await db.auth.exchangeCodeForSession(code)).error
  else if (db && token_hash && type) ok = !(await db.auth.verifyOtp({ type, token_hash })).error
  return NextResponse.redirect(ok ? `${siteUrl}${next}` : `${siteUrl}/${next.split('/')[1]}/login?error=link`)
}
