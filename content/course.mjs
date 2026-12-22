// The whole course in one shape: levels → units → lessons.
import { course, levels as first } from './lessons.mjs'
import { unit2 } from './lessons-unit-2.mjs'
import { lessonWords } from './vocabulary.mjs'

const second = Object.fromEntries(unit2.map((u) => [u.level, u]))
export { course }
export const levels = [...first, ...unit2.filter((u) => !first.some((l) => l.level === u.level))].map((l) => {
  const units = [l.unit && { title: l.unit, lessons: l.lessons }, second[l.level] && { title: second[l.level].title, lessons: second[l.level].lessons }].filter(Boolean)
  return { level: l.level, module: l.module, units, lessons: units.flatMap((u) => u.lessons) }
})
for (const l of levels) for (const x of l.lessons) x.exercises.forEach((e, i) => { e.word ??= lessonWords[`${x.slug}#${i + 1}`] })
