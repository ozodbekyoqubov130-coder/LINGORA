import 'server-only'
import { cache } from 'react'
import { requireLearner } from './supabase'
import type { Conversation, Dashboard, GrammarTopic, NewWord, Paper, PaperResult, PaperSummary, PathLesson, Progress, ReviewCard, SpeakingAttempt, TutorHome, Vocabulary, Writing, WritingHome } from './types'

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
export const getTutor = cache(read<TutorHome>('get_tutor'))
export const getSpeaking = cache(read<SpeakingAttempt[]>('get_speaking'))
export const getWritings = cache(read<WritingHome>('get_writings'))
export const getConversation = (id: string) => read<Conversation | null>('get_conversation', { p_conversation: id })()
export const getWriting = (id: string) => read<Writing | null>('get_writing', { p_writing: id })()
export const getPapers = cache(read<PaperSummary[]>('get_papers'))
export const getPaper = cache((slug: string) => read<Paper | null>('get_paper', { p_slug: slug })())
export const getPaperResult = cache((id: string) => read<PaperResult | null>('get_paper_result', { p_run: id })())
