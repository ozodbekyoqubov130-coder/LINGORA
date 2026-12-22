import { rpc } from '@/actions/result'

/** A copy of the learner's own data as a file. */
export async function GET() {
  const r = await rpc<object>('get_my_data')
  if (!r.ok) return Response.json(r, { status: r.error === 'session' ? 401 : 500, headers: { 'cache-control': 'no-store' } })
  return new Response(JSON.stringify(r.data, null, 1), { headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': 'attachment; filename="lingora-data.json"', 'cache-control': 'no-store' } })
}
