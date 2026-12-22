/** Characters `from` to `to` of paragraph `p`. */
export type Mark = { p: number; from: number; to: number }

/** Adds a highlight and joins it with those it touches. */
export function addMark(marks: Mark[], m: Mark): Mark[] {
  const near = marks.filter((x) => x.p === m.p && x.from <= m.to && x.to >= m.from)
  return [...marks.filter((x) => !near.includes(x)), { p: m.p, from: Math.min(m.from, ...near.map((x) => x.from)), to: Math.max(m.to, ...near.map((x) => x.to)) }]
}

/** A paragraph cut at the edges of its highlights. */
export function pieces(text: string, marks: Mark[]) {
  const out: { from: number; text: string; mark?: Mark }[] = []
  let at = 0
  for (const mark of [...marks].sort((a, b) => a.from - b.from)) {
    if (mark.from > at) out.push({ from: at, text: text.slice(at, mark.from) })
    out.push({ from: mark.from, text: text.slice(mark.from, mark.to), mark })
    at = mark.to
  }
  if (at < text.length) out.push({ from: at, text: text.slice(at) })
  return out
}
