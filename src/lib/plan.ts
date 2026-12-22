import { LEVELS, SKILLS, type Goal, type Level, type Skill, type SkillProfile, type Style } from './types.ts'

// Cumulative guided learning hours commonly quoted for each CEFR level (low, high).
// They are averages across learners, so everything derived from them is shown as a range.
const HOURS: Record<Level, [number, number]> = {
  A0: [0, 0], A1: [90, 100], A2: [180, 200], B1: [350, 400], B2: [500, 600], C1: [700, 800], C2: [1000, 1200],
}
const STUDY_DAYS = 6 // one rest day a week

const GOAL_WEIGHTS: Record<Goal, Partial<Record<Skill, number>>> = {
  general: {},
  ielts: { reading: 1, listening: 1, writing: 1.5, speaking: 1 },
  academic: { reading: 1.5, writing: 1.5, vocabulary: 0.5 },
  business: { writing: 1, speaking: 1, vocabulary: 0.5 },
  travel: { listening: 1, speaking: 1.5, vocabulary: 0.5 },
  speaking: { speaking: 2.5, listening: 1 },
  career: { speaking: 1, writing: 1 },
}
const STYLE_WEIGHTS: Record<Style, Partial<Record<Skill, number>>> = {
  balanced: {}, reading: { reading: 1.5 }, listening: { listening: 1.5 }, exercises: { grammar: 1, vocabulary: 1 },
}

export type PlanInput = {
  level: Level
  targetLevel: Level | null
  targetDate: string | null
  dailyMinutes: number
  goals: Goal[]
  style: Style | null
  skillProfile: SkillProfile | null
  today: string
}
export type StudyPlan = {
  weeklyMinutes: number
  blockMinutes: number
  days: Skill[][]
  weekly: { skill: Skill; minutes: number }[]
  weakest: Skill | null
  target: null | {
    level: Level
    hours: [number, number]
    /** Expected finish at the current pace, earliest and latest. */
    finish: [string, string]
    /** Minutes per study day needed to reach the target by targetDate, if one is set. */
    neededPerDay: number | null
    onTrack: boolean | null
  }
}

const addDays = (iso: string, days: number) => new Date(Date.parse(iso) + days * 864e5).toISOString().slice(0, 10)

/** The skill that fell furthest below what the overall estimate predicts, if clearly below. */
export function weakestSkill(profile: SkillProfile | null): Skill | null {
  const low = Object.entries(profile ?? {}).filter(([, v]) => v.delta <= -0.12).sort((a, b) => a[1].delta - b[1].delta)[0]
  return low ? (low[0] as Skill) : null
}

export function buildPlan(input: PlanInput): StudyPlan {
  const weakest = weakestSkill(input.skillProfile)
  const weights: Record<Skill, number> = { grammar: 2, vocabulary: 2, reading: 1.5, listening: 1.5, writing: 1, speaking: 1 }
  const add = (w: Partial<Record<Skill, number>>) => { for (const s of SKILLS) weights[s] += w[s] ?? 0 }
  input.goals.forEach((g) => add(GOAL_WEIGHTS[g]))
  if (input.style) add(STYLE_WEIGHTS[input.style])
  if (weakest) weights[weakest] += 1.5

  // Two blocks a day when there is time for two, otherwise one.
  const perDay = input.dailyMinutes >= 20 ? 2 : 1
  const total = STUDY_DAYS * perDay
  const sum = SKILLS.reduce((n, s) => n + weights[s], 0)
  const shares = SKILLS.map((skill) => {
    const exact = (weights[skill] / sum) * total
    return { skill, blocks: Math.floor(exact), rest: exact % 1 }
  })
  let left = total - shares.reduce((n, s) => n + s.blocks, 0)
  for (const s of [...shares].sort((a, b) => b.rest - a.rest)) if (left-- > 0) s.blocks++

  // Dealing blocks across the days in turn keeps one skill from landing twice on a day.
  const queue = shares.sort((a, b) => b.blocks - a.blocks).flatMap((s) => Array<Skill>(s.blocks).fill(s.skill))
  const days: Skill[][] = Array.from({ length: STUDY_DAYS }, () => [])
  queue.forEach((skill, i) => days[i % STUDY_DAYS].push(skill))
  const blockMinutes = input.dailyMinutes / perDay

  let target: StudyPlan['target'] = null
  if (input.targetLevel && LEVELS.indexOf(input.targetLevel) > LEVELS.indexOf(input.level)) {
    const [lo, hi] = [0, 1].map((i) => HOURS[input.targetLevel!][i] - HOURS[input.level][i]) as [number, number]
    const minutesPerCalendarDay = (input.dailyMinutes * STUDY_DAYS) / 7
    const finish = [lo, hi].map((h) => addDays(input.today, Math.ceil((h * 60) / minutesPerCalendarDay))) as [string, string]
    const daysLeft = input.targetDate ? Math.round((Date.parse(input.targetDate) - Date.parse(input.today)) / 864e5) : 0
    const dated = daysLeft > 0
    target = {
      level: input.targetLevel,
      hours: [lo, hi],
      finish,
      neededPerDay: dated ? Math.ceil((((lo + hi) / 2) * 60) / ((daysLeft * STUDY_DAYS) / 7)) : null,
      onTrack: dated ? finish[1] <= input.targetDate! : null,
    }
  }
  return {
    weeklyMinutes: input.dailyMinutes * STUDY_DAYS,
    blockMinutes,
    days,
    weekly: shares.filter((s) => s.blocks).map((s) => ({ skill: s.skill, minutes: s.blocks * blockMinutes })),
    weakest,
    target,
  }
}
