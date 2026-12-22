import 'server-only'
import { cache } from 'react'
import { requireLearner } from './supabase'
import type { Dashboard, GrammarTopic, NewWord, PathLesson, Progress, ReviewCard, Vocabulary } from './types'

const read = <T>(name: string, args?: Record<string, unknown>) => async () => {
  const { db } = await requireLearner()
  const { data, error } = await db.rpc(name, args)
  if (error) throw new Error(`${name}: ${error.message}`)
  return data as T
}
export const getDashboard = cache(read<Dashboard>('get_dashboard'))
export const getPath = cache(read<PathLesson[]>('get_path'))
export const getVocabulary = cache(read<Vocabulary>('get_vocabulary'))
export const getReviewQueue = cache(read<ReviewCard[]>('get_review_queue'))
export const getGrammar = cache(read<GrammarTopic[]>('get_grammar'))
export const getProgress = cache(read<Progress>('get_progress'))
export const getNewWords = (topic: string | null) => read<NewWord[]>('get_new_words', { p_topic: topic })()
