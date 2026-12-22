import type { Level, SpeakingKind } from './types.ts'

/** Original practice material. Numbers are written as words and avoided where a browser might type digits. */
export type SpeakingItem = { id: string; text: string; help?: string[] }
type Band = 'a' | 'b' | 'c'
export const bandOf = (level: Level): Band => (level < 'B1' ? 'a' : level < 'C1' ? 'b' : 'c')

const LINES: Record<Band, string[]> = {
  a: ['My brother works in a hospital near our house.', 'I usually drink green tea with my breakfast.', 'We went to the market and bought some fresh bread.', 'Can you tell me where the bus stop is, please?', 'It is cold today, so I am wearing my warm coat.', 'She likes her new school because the teachers are kind.', 'There is a small park behind the library.', 'I am going to visit my grandparents this weekend.'],
  b: ['Although the train was late, we still arrived before the film started.', 'If I had more free time, I would learn to play the guitar.', 'The hotel was cheaper than we expected, but the breakfast was excellent.', 'She has been studying engineering since she moved to the capital.', 'Could you explain how the new booking system works?', 'People who live near the river are used to the noise of the boats.', 'I forgot my umbrella, which is why my shoes are completely wet.', 'The manager suggested that we should meet again after the holiday.'],
  c: ['Had the committee listened to the engineers, the bridge would never have been closed.', 'What struck me most was not the size of the museum but how carefully everything was arranged.', 'The findings are promising, yet they should be interpreted with a degree of caution.', 'Rarely does a small company manage to challenge such an established competitor.', 'She has a remarkable ability to put nervous colleagues at ease before a presentation.', 'The policy was introduced with good intentions, but its consequences were hard to foresee.'],
}
const QUESTIONS: Record<Band, string[]> = {
  a: ['What do you do in the morning?', 'Who do you live with?', 'What food do you like, and what food do you not like?', 'What did you do last weekend?', 'What is your favourite season? Why?', 'What is there in your room?'],
  b: ['What is a skill you would like to learn, and why?', 'Describe a teacher you remember well.', 'Is it better to live in a city or in a village?', 'How has your town changed since you were a child?', 'Tell me about a problem you solved recently.', 'What makes a good friend?'],
  c: ['Should universities be free for everyone?', 'To what extent does social media shape people’s opinions?', 'Is failure necessary for success?', 'Which traditions are worth keeping, and which should change?', 'How should cities prepare for hotter summers?', 'Can a country be modern and still protect its language?'],
}
const TIMED: Record<Band, string[]> = {
  a: ['your family', 'your typical day', 'your favourite food', 'your home', 'your best friend'],
  b: ['a journey you enjoyed', 'a film or book you would recommend', 'the job you would like to have', 'a celebration in your country', 'how you use your phone'],
  c: ['a change that would improve your city', 'something people often misunderstand', 'the future of learning languages', 'a decision that shaped your life', 'what makes work meaningful'],
}
export const PICTURES: SpeakingItem[] = [
  { id: 'park', text: 'park', help: ['There is…', 'in the middle', 'under the tree', 'is reading', 'is flying a kite', 'next to'] },
  { id: 'kitchen', text: 'kitchen', help: ['On the table…', 'on the wall', 'is boiling', 'a bowl of', 'through the window', 'It looks as if…'] },
  { id: 'street', text: 'street', help: ['On the left…', 'It is raining', 'is waiting for', 'is carrying', 'in front of', 'probably'] },
]
export function speakingItems(kind: SpeakingKind, level: Level): SpeakingItem[] {
  const b = bandOf(level)
  if (kind === 'picture') return PICTURES
  const list = kind === 'question' ? QUESTIONS[b] : kind === 'timed' ? TIMED[b] : LINES[b]
  // Reading aloud starts from the first line and repeating from the last, so they do not begin with the same one.
  const items = list.map((text, i) => ({ id: `${kind}-${b}-${i + 1}`, text }))
  return kind === 'repeat' ? items.reverse() : items
}

const plain = (s: string) => s.toLowerCase().replace(/[‘’ʻʼ`]/g, "'").match(/[a-z']+/g) ?? []
export const countWords = (s: string) => plain(s).length

/** Which words of `target` were recognised, in order (longest common subsequence). This compares text: it cannot hear how a word was said. */
export function compareSpeech(target: string, heard: string) {
  const shown = target.split(/\s+/), a = shown.map((w) => plain(w).join('')), b = plain(heard)
  const n = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) n[i][j] = a[i] === b[j] ? n[i + 1][j + 1] + 1 : Math.max(n[i + 1][j], n[i][j + 1])
  const words = shown.map((text) => ({ text, ok: false }))
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { words[i].ok = true; i++; j++ } else if (n[i + 1][j] >= n[i][j + 1]) i++; else j++
  }
  return { words, matched: words.filter((w) => w.ok).length }
}
