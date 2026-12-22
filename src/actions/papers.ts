'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { rpc, type Result } from './result'

const answers = z.record(z.string().max(40), z.string().max(12_000)).refine((a) => Object.keys(a).length <= 60)
const run = z.uuid()

export async function startPaper(slug: string): Promise<Result<string>> {
  const v = z.string().max(80).safeParse(slug)
  return v.success ? rpc('start_paper', { p_slug: v.data }) : { ok: false, error: 'invalid' }
}
export async function savePaper(id: string, a: Record<string, string>): Promise<Result<null>> {
  if (!run.safeParse(id).success || !answers.safeParse(a).success) return { ok: false, error: 'invalid' }
  return rpc('save_paper', { p_run: id, p_answers: a })
}
export async function submitPaper(id: string, a: Record<string, string>): Promise<Result<string>> {
  if (!run.safeParse(id).success || !answers.safeParse(a).success) return { ok: false, error: 'invalid' }
  const r = await rpc<string>('submit_paper', { p_run: id, p_answers: a })
  revalidatePath('/[locale]', 'layout')
  return r
}
