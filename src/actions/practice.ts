'use server'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { requireLearner } from '@/lib/supabase'
import type { AnswerResult, NewWord, Practice, PracticeResult, ReviewCard, ReviewResult } from '@/lib/types'
import { rpc, type Result } from './result'

const id = z.uuid()
const invalid = { ok: false, error: 'invalid' } as const
const refresh = () => revalidatePath('/[locale]', 'layout')
const slug = z.string().regex(/^[a-z_]{1,40}$/).nullable()

export async function fetchNewWords(topic: string | null): Promise<Result<NewWord[]>> {
  return slug.safeParse(topic).success ? rpc('get_new_words', { p_topic: topic }) : invalid
}
export async function addWord(item: string, known: boolean): Promise<Result<null>> {
  return id.safeParse(item).success ? rpc('add_word', { p_item: item, p_known: known === true }) : invalid
}
/** Words still due, including the ones just missed. Called at the end of each round. */
export async function fetchReviewQueue(): Promise<Result<ReviewCard[]>> {
  const r = await rpc<ReviewCard[]>('get_review_queue')
  refresh()
  return r
}
export async function answerReview(card: string, answer: string, ms: number): Promise<Result<ReviewResult>> {
  const ok = z.object({ card: id, answer: z.string().max(120), ms: z.number().min(0) }).safeParse({ card, answer, ms }).success
  return ok ? rpc('answer_review', { p_card: card, p_answer: answer, p_ms: Math.round(Math.min(ms, 120_000)) }) : invalid
}

const ownWord = z.object({
  collection: z.string().trim().min(1).max(60), term: z.string().trim().min(1).max(80),
  translation: z.string().trim().min(1).max(160), example: z.string().trim().max(300),
})
export async function addOwnWord(input: z.input<typeof ownWord>): Promise<Result<null>> {
  const v = ownWord.safeParse(input)
  if (!v.success) return invalid
  const c = await rpc<string>('create_collection', { p_name: v.data.collection })
  if (!c.ok) return c
  const r = await rpc<null>('add_custom_word', { p_collection: c.data, p_term: v.data.term, p_translation: v.data.translation, p_example: v.data.example || null })
  refresh()
  return r
}

// Row security limits these three to the learner's own rows.
async function change(run: (db: Awaited<ReturnType<typeof requireLearner>>['db']) => PromiseLike<{ error: { message: string } | null }>): Promise<Result<null>> {
  const { error } = await run((await requireLearner()).db)
  if (error) console.error(JSON.stringify({ at: 'words', message: error.message }))
  refresh()
  return error ? { ok: false, error: 'generic' } : { ok: true, data: null }
}
export async function removeWord(card: string): Promise<Result<null>> {
  return id.safeParse(card).success ? change((db) => db.from('review_cards').delete().eq('id', card)) : invalid
}
export async function removeCollection(collection: string): Promise<Result<null>> {
  return id.safeParse(collection).success ? change((db) => db.from('collections').delete().eq('id', collection)) : invalid
}
export async function fileWord(card: string, collection: string | null): Promise<Result<null>> {
  if (!id.safeParse(card).success || !id.nullable().safeParse(collection).success) return invalid
  return change((db) => db.from('review_cards').update({ collection_id: collection }).eq('id', card))
}

export async function startPractice(topic: string | null, check: boolean): Promise<Result<Practice>> {
  return slug.safeParse(topic).success ? rpc('start_practice', { p_topic: topic, p_check: check === true }) : invalid
}
export async function submitPractice(practice: string, exercise: string, answer: string): Promise<Result<AnswerResult | { recorded: true }>> {
  const ok = z.object({ practice: id, exercise: id, answer: z.string().trim().min(1).max(300) }).safeParse({ practice, exercise, answer }).success
  return ok ? rpc('submit_practice', { p_practice: practice, p_exercise: exercise, p_answer: answer }) : invalid
}
export async function finishPractice(practice: string): Promise<Result<PracticeResult>> {
  if (!id.safeParse(practice).success) return invalid
  const r = await rpc<PracticeResult>('finish_practice', { p_practice: practice })
  refresh()
  return r
}
