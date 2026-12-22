'use server'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import type { AnswerResult, LessonResult, PlacementState } from '@/lib/types'
import { rpc, type Result } from './result'

const id = z.uuid()
const invalid = { ok: false, error: 'invalid' } as const
const refresh = () => revalidatePath('/[locale]', 'layout')

export async function startLesson(lesson: string): Promise<Result<{ run_id: string; answered: { exercise_id: string; correct: boolean }[] }>> {
  return id.safeParse(lesson).success ? rpc('start_lesson', { p_lesson: lesson }) : invalid
}
export async function submitAnswer(run: string, exercise: string, answer: string): Promise<Result<AnswerResult>> {
  const ok = z.object({ run: id, exercise: id, answer: z.string().trim().min(1).max(300) }).safeParse({ run, exercise, answer }).success
  return ok ? rpc('submit_answer', { p_run: run, p_exercise: exercise, p_answer: answer }) : invalid
}
export async function finishLesson(run: string): Promise<Result<LessonResult>> {
  if (!id.safeParse(run).success) return invalid
  const r = await rpc<LessonResult>('finish_lesson', { p_run: run })
  refresh()
  return r
}
export async function startPlacement(audio: boolean): Promise<Result<PlacementState>> {
  return rpc('start_placement', { p_audio: audio === true })
}
export async function answerPlacement(assessment: string, item: string, choice: number | null): Promise<Result<PlacementState>> {
  const ok = z.object({ assessment: id, item: id, choice: z.number().int().min(0).max(9).nullable() }).safeParse({ assessment, item, choice }).success
  if (!ok) return invalid
  const r = await rpc<PlacementState>('answer_placement', { p_assessment: assessment, p_item: item, p_choice: choice })
  if (r.ok && r.data.done) refresh()
  return r
}
export async function claimChallenge(): Promise<Result<number>> {
  const r = await rpc<number>('claim_daily_challenge')
  refresh()
  return r
}
