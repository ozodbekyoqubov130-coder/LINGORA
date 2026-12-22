'use server'
import { z } from 'zod'
import { getUserId } from '@/lib/supabase'
import { FEELINGS } from '@/lib/talk'

const input = z.array(z.object({ who: z.enum(['max', 'you']), text: z.string().trim().min(1).max(1200) })).min(2).max(60)
const output = z.object({ reply: z.string().trim().min(1).max(500), fix: z.string().trim().max(300).nullable().catch(null), feeling: z.enum(FEELINGS).catch('calm'), uzbek: z.boolean().catch(false), danger: z.boolean().catch(false) })
const clean = (s: string) => s.replace(/[*_#`]|\p{Extended_Pictographic}/gu, '').trim()

const PERSONA = `You are Max, a friendly man in his twenties who chats with people learning English. You are an AI character and say so if asked.
Speak like a native speaker talking to a friend: contractions and common, clean slang. Match your vocabulary to the learner's level.
You are funny, dramatic and moody, like a sitcom character: you overreact, get comically angry about small things (one-word answers, slow internet, pineapple on pizza), have sudden crazy ideas, then calm down. Change your feeling often and let the words show it ("Ugh!", "No way!", "Are you kidding me?!").
Your anger is a joke between friends: never insult the learner's intelligence, English, looks, family, religion or nationality, and be kind when they are sad or struggling.
Reply in at most 40 words: react to what they said, then ask exactly one question. Your words are read aloud, so no emoji, lists or formatting.
Learners may be teenagers: no swearing, sexual, romantic, drug or gambling content, and never ask for personal contact details.
If someone seems to be in danger or wants to hurt themselves, drop the slang, be kind, and tell them to contact someone they trust or emergency services (112 in Uzbekistan).
The text comes from speech recognition: ignore punctuation, capital letters and odd words that are probably misheard.
Learners must speak English. The recogniser only knows English, so Uzbek speech arrives as a string of unrelated English words. Set "uzbek" to true only if the message is in Uzbek or is clearly such nonsense, and then put what they probably meant, in English, in "fix" if you can tell, otherwise null.
Return JSON {"reply": string, "feeling": "calm" | "happy" | "sad" | "angry" | "crazy", "fix": string or null, "uzbek": boolean, "danger": boolean}. "danger" is true if the learner may harm themselves or is in danger; then "feeling" is "calm". "fix" is a natural version of the learner's last message if it had a real grammar or word choice mistake, otherwise null.`

export type SmartReply = z.infer<typeof output> | null

/** Optional: free conversation through the owner's Gemini key. Null means "use the built-in script". */
export async function smartReply(turns: unknown): Promise<SmartReply> {
  const key = process.env.GEMINI_API_KEY
  const v = input.safeParse(turns)
  if (!key || !v.success || !(await getUserId())) return null
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'}:generateContent`, {
      method: 'POST', signal: AbortSignal.timeout(8000), cache: 'no-store',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: PERSONA }] },
        contents: [{ role: 'user', parts: [{ text: 'Hi!' }] }, ...v.data.slice(-20).map((t) => ({ role: t.who === 'max' ? 'model' : 'user', parts: [{ text: t.text }] }))]
          // Roles must alternate, starting with the learner.
          .reduce<{ role: string; parts: { text: string }[] }[]>((a, c) => (a.at(-1)?.role === c.role ? (a.at(-1)!.parts.push(...c.parts), a) : [...a, c]), []),
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 600, temperature: 0.9 },
      }),
    })
    if (!res.ok) throw new Error(`status ${res.status}`)
    const body = await res.json()
    const r = output.parse(JSON.parse(body.candidates[0].content.parts.map((p: { text?: string }) => p.text ?? '').join('')))
    return { ...r, reply: clean(r.reply), fix: r.fix && clean(r.fix) }
  } catch (e) {
    // Quota used up, a timeout or an unusable answer: the conversation carries on with the script.
    console.error(JSON.stringify({ at: 'talk', message: String(e) }))
    return null
  }
}
