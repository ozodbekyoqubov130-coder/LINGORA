'use server'
import { z } from 'zod'
import { languageModel } from '@/ai'
import type { Turn } from '@/ai/model'
import { tracked } from '@/ai/run'
import { rpc, type ErrorKey } from './result'

const input = z.array(z.object({ who: z.enum(['max', 'you']), text: z.string().trim().min(1).max(1200) })).min(2).max(60)
const output = z.object({ reply: z.string(), fix: z.string().nullable() })
const clean = (s: string, max: number) => s.replace(/[*_#`]|\p{Extended_Pictographic}/gu, '').trim().slice(0, max)

const PERSONA = `You are Max, a friendly man in his twenties who chats with people learning English. You are an AI character and say so if asked.
Speak like a native speaker talking to a friend: contractions and common, clean slang. Match your vocabulary to the learner's level.
Reply in at most 40 words: react to what they said, then ask exactly one question. Your words are read aloud, so no emoji, lists or formatting.
Learners may be teenagers: no swearing, sexual, romantic, drug or gambling content, and never ask for personal contact details.
If someone seems to be in danger or wants to hurt themselves, drop the slang, be kind, and tell them to contact someone they trust or emergency services (112 in Uzbekistan).
The text comes from speech recognition: ignore punctuation, capital letters and odd words that are probably misheard.
Return JSON {"reply": string, "fix": string or null}. "fix" is a natural version of the learner's last message if it had a real grammar or word choice mistake, otherwise null.`

export type SmartReply = { reply: string; fix: string | null } | { error: ErrorKey }

/** Free conversation through the AI provider, for adults who agreed. On an error the built-in script carries on. */
export async function smartReply(turns: unknown): Promise<SmartReply> {
  const v = input.safeParse(turns)
  if (!v.success) return { error: 'invalid' }
  if (!languageModel()) return { error: 'aiOff' }
  const begun = await rpc<string>('begin_talk')
  if (!begun.ok) return { error: begun.error }
  // Roles must alternate, starting with the learner.
  const messages: Turn[] = [{ role: 'user', content: 'Hi!' }]
  for (const t of v.data.slice(-20)) {
    const role = t.who === 'max' ? 'assistant' : 'user', last = messages[messages.length - 1]
    if (last.role === role) last.content += `\n${t.text}`
    else messages.push({ role, content: t.text })
  }
  const r = await tracked(begun.data, 'talk', async (m, onUsage) => {
    const o = await m.object({ system: PERSONA, prompt: '', messages, schema: output, maxTokens: 1500, quick: true, signal: AbortSignal.timeout(12_000), onUsage })
    const reply = clean(o.reply, 500)
    return reply ? { ok: true, data: { reply, fix: o.fix ? clean(o.fix, 300) || null : null } } : { ok: false, error: 'aiFailed' }
  })
  return r.ok ? r.data : { error: r.error }
}
