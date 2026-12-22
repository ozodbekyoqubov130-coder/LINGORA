import type { Level } from '../lib/types.ts'

/** The grammar lab topics a mistake can be filed under. A test keeps this equal to the published content. */
export const GRAMMAR_TOPICS = [
  'to_be', 'articles', 'parts_of_speech', 'present_simple', 'present_continuous', 'prepositions', 'past_simple', 'future',
  'modals', 'comparatives', 'present_perfect', 'conditionals', 'relative_clauses', 'gerunds_infinitives', 'passive',
  'reported_speech', 'punctuation', 'inversion', 'emphasis',
] as const
export type GrammarTopicSlug = (typeof GRAMMAR_TOPICS)[number]

const LANGUAGE = { en: 'English', uz: 'Uzbek (Latin script, with oʻ and gʻ)', ru: 'Russian' }
export type Lang = keyof typeof LANGUAGE
export const languageName = (l: Lang) => LANGUAGE[l]

const STYLE: Record<Level, string> = {
  A0: 'Use only the most common words, present tense and sentences of at most 6 words. One idea per message, at most 2 short sentences.',
  A1: 'Use very common words, simple present and past, and sentences of at most 8 words. At most 2 or 3 short sentences.',
  A2: 'Use everyday words and simple tenses. Short, clear sentences, at most 3.',
  B1: 'Use common words and a few useful new ones the context makes clear. 2 to 4 sentences.',
  B2: 'Use natural, varied English, including common idioms. 2 to 4 sentences.',
  C1: 'Use rich, precise, idiomatic English as you would with a fluent colleague. 2 to 5 sentences.',
  C2: 'Speak exactly as you would to an educated native speaker, with nuance and register. 2 to 5 sentences.',
}
export const isBeginner = (l: Level) => l === 'A0' || l === 'A1' || l === 'A2'
export const levelStyle = (l: Level) => STYLE[l]

/** How much of the learner's own language the tutor uses in conversation. */
export function chatLanguage(level: Level, lang: Lang) {
  if (lang === 'en') return 'Write only in English.'
  if (isBeginner(level)) return `Converse in English. When you explain a word, a rule or a correction, explain it in ${LANGUAGE[lang]}. If the learner writes in ${LANGUAGE[lang]} or seems lost, help briefly in ${LANGUAGE[lang]} and show how to say it in English.`
  if (level === 'B1') return `Converse and explain in simple English. Use ${LANGUAGE[lang]} only for a hard idea or when the learner asks.`
  return `Use English only, explanations included. Switch to ${LANGUAGE[lang]} only if the learner explicitly asks for it.`
}

/** Shared by every prompt. */
export const HONESTY = `State only grammar rules you are certain of. If usage varies, say so. Never invent sources, statistics or exam rules. You see written text only, so say nothing about pronunciation, accent or speaking speed.`
