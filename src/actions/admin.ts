'use server'
// Every function here is also checked in the database, which refuses anyone without the right role.
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { rpc, type Result } from './result'

const bad = { ok: false, error: 'invalid' } as const
async function change(name: string, args: Record<string, unknown>): Promise<Result<null>> {
  const r = await rpc<null>(name, args)
  if (r.ok) revalidatePath('/[locale]', 'layout')
  return r
}
const item = z.object({ kind: z.enum(['lesson', 'grammar', 'paper']), slug: z.string().max(80), on: z.boolean() })
const limits = z.object({ limits: z.record(z.enum(['tutor', 'talk', 'report', 'writing']), z.number().int().min(0).max(999)), day: z.number().int().min(0).max(100_000), minute: z.number().int().min(0).max(1000) })

export async function publish(input: z.infer<typeof item>) { const v = item.safeParse(input); return v.success ? change('admin_publish', { p_kind: v.data.kind, p_slug: v.data.slug, p_on: v.data.on }) : bad }
export async function decideNickname(code: string, reset: boolean) { return z.string().max(20).safeParse(code).success ? change('admin_nickname', { p_code: code, p_reset: !!reset }) : bad }
export async function saveLimits(input: z.infer<typeof limits>) { const v = limits.safeParse(input); return v.success ? change('admin_ai_limits', { p_limits: v.data.limits, p_day: v.data.day, p_minute: v.data.minute }) : bad }
export async function setRole(email: string, role: string | null) { return z.email().safeParse(email).success && z.enum(['admin', 'editor', 'analyst']).nullable().safeParse(role).success ? change('admin_role', { p_email: email, p_role: role }) : bad }
