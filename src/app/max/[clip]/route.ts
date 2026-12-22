import { uzbekClip } from '@/lib/max-voice'

export const maxDuration = 60

/** /max/scold-1.wav. Kept by the CDN, so listeners do not use up the voice quota. */
export async function GET(_: Request, { params }: RouteContext<'/max/[clip]'>) {
  const { clip } = await params
  try {
    const sound = await uzbekClip(clip.replace(/\.wav$/, ''))
    if (sound) return new Response(new Uint8Array(sound), { headers: { 'content-type': 'audio/wav', 'cache-control': 'public, max-age=604800, s-maxage=31536000' } })
  } catch (e) {
    console.error(JSON.stringify({ at: 'max-voice', message: String(e) }))
  }
  return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } }) // Max uses the device's voice instead
}
