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
  weak_topics: { topic: string; wrong: number; answered: number; lesson_slug: string }[]
  challenge: { kind: 'correct_answers' | 'pass_lessons'; goal: number; progress: number; reward: number; claimed: boolean }
  assessment: { level: Level; confidence: number; skill_profile: SkillProfile; completed_at: string } | null
}

export type Exercise = { id: string; position: number; kind: 'choice' | 'gap' | 'order'; prompt: string; options: string[] | null }
export type AnswerResult = { correct: boolean; answer: string; feedback: Localised }
export type LessonResult = { correct: number; total: number; passed: boolean; xp: number; opened_level: Level | null; weak_topics: string[] }

export type PlacementItem = { id: string; skill: Skill; passage: string | null; audio_text: string | null; prompt: string; options: string[] }
export type PlacementState = { done: true } | { done: false; assessment_id: string; number: number; max: number; item: PlacementItem }
