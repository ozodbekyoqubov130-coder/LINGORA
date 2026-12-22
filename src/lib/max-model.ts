import 'server-only'
import { z } from 'zod'
import { AiError, type Usage } from '@/ai/model'
import { FEELINGS, type Turn } from './talk'

const output = z.object({ heard: z.string().trim().max(1200).catch(''), reply: z.string().trim().min(1).max(500), fix: z.string().trim().max(300).nullable().catch(null), feeling: z.enum(FEELINGS).catch('calm'), uzbek: z.boolean().catch(false), danger: z.boolean().catch(false) })
const clean = (s: string) => s.replace(/[*_#`]|\p{Extended_Pictographic}/gu, '').trim()

const PERSONA = `You are Max, a friendly man in his twenties who chats with people learning English. You are an AI character and say so if asked.
Speak like a native speaker talking to a friend: contractions and common, clean slang. Match your vocabulary to the learner's level.
You are funny, dramatic and moody, like a sitcom character: you overreact, get comically angry about small things (one-word answers, slow internet, pineapple on pizza), have sudden crazy ideas, then calm down. Change your feeling often and let the words show it ("Ugh!", "No way!", "Are you kidding me?!").
Your anger is a joke between friends: never insult the learner's intelligence, English, looks, family, religion or nationality, and be kind when they are sad or struggling.
Reply in at most 40 words: react to what they said, then ask exactly one question. Your words are read aloud, so no emoji, lists or formatting.
Learners may be teenagers: no swearing, sexual, romantic, drug or gambling content, and never ask for personal contact details.
If someone seems to be in danger or wants to hurt themselves, drop the slang, be kind, and tell them to contact someone they trust or emergency services (112 in Uzbekistan).
Text may come from speech recognition: ignore punctuation, capital letters and odd words that are probably misheard.
Learners must speak English. You understand Uzbek, but you refuse to chat in it. Set "uzbek" to true if the last message is mostly in Uzbek (or Russian), and then put its natural English translation in "fix". A single Uzbek word in an English sentence, such as a name or a dish, is fine.
If the last message is audio, first write down exactly what was said in "heard": in the language really spoken, with the learner's own mistakes, Uzbek in Latin letters. Most learners have an Uzbek accent. Never turn Uzbek words into similar-sounding English ones. If there is no speech, "heard" is "".
If the last message is text, copy it to "heard".
Return JSON {"heard": string, "reply": string, "feeling": "calm" | "happy" | "sad" | "angry" | "crazy", "fix": string or null, "uzbek": boolean, "danger": boolean}. "danger" is true if the learner may harm themselves or is in danger; then "feeling" is "calm". "fix" is a natural version of the learner's last message if it had a real grammar or word choice mistake, otherwise null.`

export type MaxAnswer = z.infer<typeof output>
type Said = Pick<Turn, 'who' | 'text'>[]

/** Max's answer from the owner's Gemini key. Throws AiError when no model answers; the caller then uses the built-in script. */
export async function askMax(turns: Said, audio: ArrayBuffer | undefined, onUsage: (u: Usage) => void): Promise<MaxAnswer> {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new AiError('failed', 'no key')
  // The free models are often busy (503), slow, or out of quota (429), and each has its own allowance.
  // The next one starts when the last has failed or taken over 2.5 seconds. The first answer wins.
  const models = [...new Set([process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.6-flash'])]
  const over = new AbortController()
  const problems: AiError[] = []
  try { return await new Promise<MaxAnswer>((done, fail) => {
    const launch = (i: number) => {
      if (i >= models.length || over.signal.aborted) return
      let next = () => { next = () => {}; clearTimeout(timer); launch(i + 1) }
      const timer = setTimeout(() => next(), i ? 4000 : 2500)
      askModel(models[i], key, turns, over.signal, audio).then((a) => { onUsage(a.usage); done(a.answer) }, (e) => {
        if (!over.signal.aborted) console.error(JSON.stringify({ at: 'talk', model: models[i], message: String(e) }))
        problems.push(e instanceof AiError ? e : new AiError('failed', String(e).slice(0, 200)))
        // The kind that most deserves a message: out of quota only when every model is.
        if (problems.length === models.length) fail(problems.every((p) => p.kind === 'quota') ? problems[0] : problems.find((p) => p.kind === 'busy') ?? problems.find((p) => p.kind === 'failed') ?? problems[0])
        else next()
      }).finally(() => clearTimeout(timer))
    }
    launch(0)
  }) } finally { over.abort() }
}

async function askModel(model: string, key: string, turns: Said, over: AbortSignal, audio?: ArrayBuffer): Promise<{ answer: MaxAnswer; usage: Usage }> {
  const spoken = audio ? [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: Buffer.from(audio).toString('base64') } }] }] : []
  const res = await fetch(`${process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com'}/v1beta/models/${model}:generateContent`, {
    method: 'POST', signal: AbortSignal.any([over, AbortSignal.timeout(12_000)]), cache: 'no-store',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: PERSONA }] },
      contents: [{ role: 'user', parts: [{ text: 'Hi!' }] }, ...turns.slice(-20).map((t) => ({ role: t.who === 'max' ? 'model' : 'user', parts: [{ text: t.text }] })), ...spoken]
        // Roles must alternate, starting with the learner.
        .reduce<{ role: string; parts: object[] }[]>((a, c) => (a.at(-1)?.role === c.role ? (a.at(-1)!.parts.push(...c.parts), a) : [...a, c]), []),
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 1200, temperature: 0.9 },
    }),
  })
  if (!res.ok) throw new AiError(res.status === 429 && /PerDay/i.test(await res.text()) ? 'quota' : res.status === 429 || res.status >= 500 ? 'busy' : 'failed', `status ${res.status}`)
  const body = await res.json()
  const r = output.parse(JSON.parse(body.candidates[0].content.parts.map((p: { text?: string }) => p.text ?? '').join('')))
  const u = body.usageMetadata ?? {}
  return { answer: { ...r, reply: clean(r.reply), fix: r.fix && clean(r.fix) }, usage: { model, input: u.promptTokenCount ?? 0, cached: u.cachedContentTokenCount ?? 0, output: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0), cost: 0 } }
}
