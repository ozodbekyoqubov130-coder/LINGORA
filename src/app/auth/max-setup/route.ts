// Temporary: checks that Max hears Uzbek. Removed right after use.
import { createHash } from 'node:crypto'
import { askMax } from '@/lib/max-model'
import { uzbekClip } from '@/lib/max-voice'

export const maxDuration = 60
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams
  if (createHash('sha256').update(q.get('k') ?? '').digest('hex') !== 'd0df6e6cc4849785ae37fef3953d434d8f29c62408e535ee4986e2a7948e00ad') return new Response(null, { status: 404 })
  try {
    const sound = await uzbekClip(q.get('clip') ?? '')
    const text = q.get('text')
    const began = Date.now()
    const answer = text ? await askMax([{ who: 'max', text: 'What did you do today?' }, { who: 'you', text }]) : sound && (await askMax([{ who: 'max', text: 'What did you do today?' }], new Uint8Array(sound).buffer))
    return Response.json({ bytes: sound?.length, head: sound?.subarray(0, 4).toString('latin1'), seconds: sound && (sound.length - 44) / 48000, ms: Date.now() - began, answer })
  } catch (e) { return Response.json({ error: String(e) }) }
}
