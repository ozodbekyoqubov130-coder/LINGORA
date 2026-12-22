import 'server-only'
import { CARE_UZ, SCOLDS } from './talk'

function findAudio(x: unknown): string | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  if (typeof o.data === 'string' && o.data.length > 1000) return o.data
  for (const v of Object.values(o)) { const hit = findAudio(v); if (hit) return hit }
  return null
}

/** One of Max's fixed Uzbek lines, spoken with feeling. Only these lines can be requested. */
export async function uzbekClip(clip: string): Promise<Buffer | null> {
  const line = [...SCOLDS, CARE_UZ].find((l) => l.clip === clip)
  const key = process.env.GEMINI_API_KEY
  if (!line || !key) return null
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    signal: AbortSignal.timeout(40_000),
    cache: 'force-cache', // each line is made once and kept between deployments
    body: JSON.stringify({
      model: 'gemini-3.8-flash-tts',
      input: [{ type: 'user_input', content: [{ type: 'text', text: line.uz, annotations: [{ type: 'speech_metadata', style: line === CARE_UZ ? 'warm, calm, sincere, slow' : 'furious and exasperated, shouting, comically over the top, like an angry friend' }] }] }],
      response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: 'Fenrir' }] },
    }),
  })
  if (!res.ok) throw new Error(`status ${res.status}: ${(await res.text()).slice(0, 300)}`)
  const data = findAudio(await res.json())
  if (!data) throw new Error('no audio in the answer')
  return Buffer.from(data, 'base64')
}
