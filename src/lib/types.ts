import type { Mode, Scenario } from '../ai/scenarios.ts'
import type { ChatMessage, Report } from '../ai/tutor.ts'
import type { Feedback } from '../ai/writing.ts'
import type { Category } from '../ai/writing-tasks.ts'

export const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
export type Level = (typeof LEVELS)[number]
export const SKILLS = ['grammar', 'vocabulary', 'reading', 'listening', 'writing', 'speaking'] as const
export type Skill = (typeof SKILLS)[number]
export const GOALS = ['general', 'ielts', 'academic', 'business', 'travel', 'speaking', 'career'] as const
export type Goal = (typeof GOALS)[number]
export const STYLES = ['balanced', 'reading', 'listening', 'exercises'] as const
export type Style = (typeof STYLES)[number]
export const NATIVE = ['uz', 'ru', 'kk', 'tg', 'kaa', 'other'] as const
export const ACCENTS = ['us', 'gb'] as const
export type Accent = (typeof ACCENTS)[number]
export const MINUTES = [10, 15, 30, 45, 60] as const

export type Localised = { en: string; uz: string; ru: string }

export type Profile = {
  id: string
  full_name: string
  native_language: (typeof NATIVE)[number] | null
  accent: Accent
  timezone: string
  self_level: Level | null
  path_level: Level | null
  goals: Goal[]
  daily_minutes: number
  target_level: Level | null
  target_date: string | null
  practice_style: Style | null
  onboarded_at: string | null
  ai_consent_at: string | null
}

export type PathLesson = {
  lesson_id: string
  slug: string
  title: string
  objective: Localised
  minutes: number
  level: Level
  unit_title: string
  passed: boolean
  in_progress: boolean
  best_score: number | null
  unlocked: boolean
}

export type SkillProfile = Partial<Record<Skill, { answered: number; delta: number }>>

export type Dashboard = {
  today: string
  total_xp: number
  activity: { xp: number; answered: number; correct: number; lessons_passed: number; active_seconds: number }
  week: { day: string; xp: number; seconds: number; active: boolean }[]
  streak: number
  skills: Partial<Record<Skill, { answered: number; accuracy: number }>>
  weak_topics: { topic: string; wrong: number; answered: number; grammar: boolean }[]
  words: { due: number; total: number; strong: number }
  challenge: { kind: 'correct_answers' | 'pass_lessons' | 'review_words'; goal: number; progress: number; reward: number; claimed: boolean }
  assessment: { level: Level; confidence: number; skill_profile: SkillProfile; completed_at: string } | null
}

export type Exercise = { id: string; position: number; kind: 'choice' | 'gap' | 'order'; prompt: string; options: string[] | null }
export type AnswerResult = { correct: boolean; answer: string; feedback: Localised }
export type LessonResult = { correct: number; total: number; passed: boolean; xp: number; opened_level: Level | null; weak_topics: string[] }

export type PlacementItem = { id: string; skill: Skill; passage: string | null; audio_text: string | null; prompt: string; options: string[] }
export type PlacementState = { done: true } | { done: false; assessment_id: string; number: number; max: number; item: PlacementItem }

export type Word = {
  term: string; kind: string | null; level: Level | null; topic: string | null; definition: string | null
  uz: string; ru: string
  /** The word itself stands in [brackets]. */
  example: string | null
  synonyms: string[]; antonyms: string[]; family: string[]; collocations: string[]
}
export type NewWord = Word & { id: string }
export const STRENGTHS = ['new', 'learning', 'growing', 'strong', 'known'] as const
export type SavedWord = Word & { id: string; collection_id: string | null; source: 'chosen' | 'mistake' | 'own'; due_at: string; lapses: number; strength: (typeof STRENGTHS)[number] }
export type Vocabulary = {
  due: number; next_due: string | null; new_left: number
  topics: { topic: string; total: number; added: number }[]
  collections: { id: string; name: string }[]
  words: SavedWord[]
}
export type ReviewCard = { card_id: string } & (
  | { mode: 'choice'; term: string; options: ({ id: string } & Localised)[] }
  | { mode: 'type'; en: string | null; uz: string; ru: string; hint: string; cloze: string | null }
)
export type ReviewResult = { correct: boolean; word: Word; next_days: number; xp: number }

export type GrammarTopic = { slug: string; level: Level; category: string; title: Localised; answered: number; recent_accuracy: number | null; checked: boolean }
export type Practice = { practice_id: string; is_check: boolean; exercises: Exercise[]; answered: string[] }
export type PracticeResult = {
  correct: number; total: number; passed: boolean; xp: number
  review: { prompt: string; given: string; correct: boolean; answer: string; feedback: Localised }[]
}

export const SPEAKING = ['read', 'repeat', 'question', 'picture', 'timed'] as const
export type SpeakingKind = (typeof SPEAKING)[number]
export type SpeakingAttempt = { id: number; kind: SpeakingKind; item: string; words: number; matched: number | null; target: number | null; seconds: number; created_at: string }

export type Recurring = { topic: string; times: number }[]
export type TutorHome = {
  consent: boolean; left: number; recurring: Recurring
  conversations: { id: string; scenario: Scenario; started_at: string; ended: boolean; messages: number }[]
}
export type Conversation = {
  id: string; scenario: Scenario; mode: Mode; level: Level; ended: boolean; left: number; report: Report | null; messages: ChatMessage[]
}
export type WritingHome = {
  consent: boolean; left: number; recurring: Recurring
  texts: { id: string; category: Category; words: number; created_at: string; start: string; checked: boolean }[]
}
export type Writing = { id: string; category: Category; task: string; body: string; words: number; level: Level; feedback: Feedback | null; created_at: string }

export type PaperKind = 'reading' | 'listening' | 'writing'
type PaperHead = { slug: string; kind: PaperKind; level: Level; title: string; exam: boolean; minutes: number }
export type PaperSummary = PaperHead & { questions: number; open: boolean; best: number | null; last: { id: string; correct: number | null; total: number | null; submitted_at: string } | null }
export type Table = { caption: string; head: string[]; rows: string[][] }
export type PaperPart = {
  title?: string; intro?: string
  paragraphs?: (string | { label: string; text: string })[]
  lines?: { who: string; text: string }[]
  groups?: { from: number; to: number; instruction: string; list?: string[] }[]
  words?: { term: string; uz: string; ru: string; example: string }[]
  task?: string; table?: Table; minutes?: number; aim?: number; category?: 'ielts1' | 'ielts2'
}
export type PaperQuestion = { id: string; number: number; part: number; kind: 'choice' | 'select' | 'gap'; prompt: string; options: string[] | null }
export type Paper = PaperHead & { count: number; part_count: number } & (
  | { run: null; parts: null; questions: null }
  | { run: { id: string; answers: Record<string, string>; seconds_left: number | null }; parts: PaperPart[]; questions: PaperQuestion[] }
)
export type PaperResult = PaperHead & {
  id: string; correct: number | null; total: number | null; answered: number; submitted_at: string; xp: number; seconds: number
  parts: PaperPart[]; answers: Record<string, string> | null
  questions: (PaperQuestion & { given: string; correct: boolean; answer: string; evidence: string | null })[]
}

export type Missions = {
  challenge: Dashboard['challenge']; new: string[]; streak: { current: number; best: number }
  missions: { key: 'minutes' | 'variety' | 'days' | 'papers' | 'words'; period: 'day' | 'week'; goal: number; progress: number; reward: number; claimed: boolean }[]
  achievements: { key: string; goal: number; progress: number; earned_at: string | null }[]
}
type Person = { id: string; nickname: string }
export type Social = {
  nickname: string; code: string; in_league: boolean
  league: { tier: number; ends: string; rows: (Person & { xp: number; me: boolean; place: number })[] } | null
  friends: (Person & { xp: number; streak: number })[]; received: Person[]; sent: Person[]
}
export type Role = 'admin' | 'editor' | 'analyst'
export type AdminStats = {
  learners: number; onboarded: number; tested: number; active7: number; active30: number
  days: { day: string; new: number; active: number }[]; cohort: { joined: number; back: number }
  month: Record<'lessons' | 'reviews' | 'papers' | 'speaking', number>; levels: Partial<Record<Level, number>>
  ai: { kind: string; status: string; n: number }[]; hard: { source: string; prompt: string; answers: number; accuracy: number }[]
}
export type AdminContent = { kind: 'lesson' | 'grammar' | 'paper'; slug: string; title: string | null; level: Level; published: boolean }[]
export type AdminSettings = {
  limits: Record<'tutor' | 'talk' | 'report' | 'writing', number>; shared: { day: number; minute: number }
  staff: { email: string; role: Role; me: boolean }[]; log: { at: string; action: string; detail: Record<string, unknown>; email: string | null }[]
}

export type Progress = {
  today: string
  days: { day: string; answered: number; seconds: number }[]
  totals: { answered: number; seconds: number; active_days: number; xp: number }
  words: { new: number; learning: number; growing: number; strong: number }
  recall: { reviews: number; rate: number | null }
  assessments: { level: Level; confidence: number; completed_at: string }[]
}
