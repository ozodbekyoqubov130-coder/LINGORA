// Temporary: records Max's fixed Uzbek lines once. Removed right after use.
import { createHash } from 'node:crypto'
import { askMax } from '@/lib/max-model'
import { CARE_UZ, SCOLDS } from '@/lib/talk'

export const maxDuration = 60
const allowed = (r: Request) => createHash('sha256').update(r.headers.get('x-setup') ?? '').digest('hex') === 'd0df6e6cc4849785ae37fef3953d434d8f29c62408e535ee4986e2a7948e00ad'

export async function GET(request: Request) {
  if (!allowed(request)) return new Response(null, { status: 404 })
  const q = new URL(request.url).searchParams
  const line = [...SCOLDS, CARE_UZ].find((l) => l.clip === q.get('clip'))
  if (!line) return new Response('no such clip', { status: 400 })
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY ?? '' },
    body: JSON.stringify({
      model: q.get('model') ?? 'gemini-3.8-flash-tts',
      input: [{ type: 'user_input', content: [{ type: 'text', text: line.uz, annotations: [{ type: 'speech_metadata', style: line.clip === 'care' ? 'warm, calm, sincere, slow' : 'furious and exasperated, shouting, comically over the top, like an angry friend' }] }] }],
      response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: q.get('voice') ?? 'Fenrir' }] },
    }),
  })
  return new Response(res.body, { status: res.status, headers: { 'content-type': 'application/json' } })
}
export async function POST(request: Request) {
  if (!allowed(request)) return new Response(null, { status: 404 })
  return Response.json(await askMax([{ who: 'max', text: 'Are you ready? What did you do today?' }], await request.arrayBuffer()))
}
