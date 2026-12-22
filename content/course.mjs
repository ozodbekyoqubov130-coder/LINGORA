// The whole course in one shape: levels → units → lessons.
import { course, levels as first } from './lessons.mjs'
import { unit2 } from './lessons-unit-2.mjs'
import { unit3 } from './lessons-unit-3.mjs'
import { unit4 } from './lessons-unit-4.mjs'
import { lessonWords } from './vocabulary.mjs'

const later = [unit2, unit3, unit4]
export { course }
export const levels = [...first, ...unit2.filter((u) => !first.some((l) => l.level === u.level))].map((l) => {
  const units = [l.unit && { title: l.unit, lessons: l.lessons }, ...later.map((list) => list.find((u) => u.level === l.level))].filter(Boolean)
  return { level: l.level, module: l.module, units, lessons: units.flatMap((u) => u.lessons) }
})
for (const l of levels) for (const x of l.lessons) x.exercises.forEach((e, i) => { e.word ??= lessonWords[`${x.slug}#${i + 1}`] })
