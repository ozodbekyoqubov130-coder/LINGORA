// Text helpers shared by the server and the browser. No dependencies, so pages stay small.

/** Splits an "immediate" reply into its correction and the rest. Works on a half-received reply too. */
export function parseReply(raw: string): { fix: { text: string; why: string } | null; text: string } {
  const s = raw.trimStart()
  if (!s.startsWith('[[fix]]')) return { fix: null, text: '[[fix]]'.startsWith(s.slice(0, 7)) ? '' : s }
  const end = s.indexOf('\n'), line = s.slice(7, end < 0 ? undefined : end)
  const [text, why = ''] = line.split('||')
  return { fix: { text: text.trim(), why: why.trim() }, text: end < 0 ? '' : s.slice(end + 1).trim() }
}

const flat = (s: string) => s.toLowerCase().replace(/[‘’ʻʼ`]/g, "'").replace(/[“”]/g, '"')
const plain = (s: string) => flat(s).replace(/\s+/g, ' ').trim()
/** Keeps only corrections of words the learner really wrote, so feedback cannot rest on an invented quote. */
export const grounded = <T extends { quote: string; corrected: string }>(source: string, list: T[]) =>
  list.filter((m) => plain(m.quote) && plain(source).includes(plain(m.quote)) && m.quote.trim() !== m.corrected.trim())

export const sameAnswer = (a: string, b: string) => plain(a).replace(/[.,!?;]+$/, '') === plain(b).replace(/[.,!?;]+$/, '')

/** Cuts the text at each corrected phrase, so the page can mark it. */
export function markText(body: string, quotes: string[]): { text: string; n?: number }[] {
  const hay = flat(body), out: { text: string; n?: number }[] = []
  const spots: { at: number; end: number; n: number }[] = []
  let from = 0
  quotes.forEach((q, i) => {
    const needle = flat(q.trim())
    let at = hay.indexOf(needle, from)
    if (at < 0) at = hay.indexOf(needle)
    if (!needle || at < 0 || spots.some((s) => at < s.end && at + needle.length > s.at)) return
    spots.push({ at, end: at + needle.length, n: i + 1 }); from = at + needle.length
  })
  let pos = 0
  for (const s of spots.sort((a, b) => a.at - b.at)) {
    if (s.at > pos) out.push({ text: body.slice(pos, s.at) })
    out.push({ text: body.slice(s.at, s.end), n: s.n }); pos = s.end
  }
  if (pos < body.length) out.push({ text: body.slice(pos) })
  return out
}
