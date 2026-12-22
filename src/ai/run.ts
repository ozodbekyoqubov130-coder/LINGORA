import 'server-only'
import { rpc, type ErrorKey, type Result } from '@/actions/result'
import { languageModel } from '.'
import { AiError, type LanguageModel, type Usage } from './model'

const SHOWN = { refused: 'aiRefused', busy: 'aiBusy', quota: 'aiShared', failed: 'aiFailed' } as const satisfies Record<AiError['kind'], ErrorKey>

/** Runs one counted AI request and records how it ended, whatever happens. */
export async function tracked<T>(request: string, kind: string, work: (m: LanguageModel, onUsage: (u: Usage) => void) => Promise<Result<T>>): Promise<Result<T>> {
  const started = Date.now()
  let usage: Usage | null = null, status = 'failed', out: Result<T>
  const m = languageModel()
  try {
    out = m ? await work(m, (u) => { usage = u }) : { ok: false, error: 'aiOff' }
    if (out.ok) status = 'ok'
  } catch (e) {
    const k = e instanceof AiError ? e.kind : 'failed'
    if (k === 'refused') status = 'refused'
    // Never log what the learner wrote.
    console.error(JSON.stringify({ at: 'ai', kind, request, error: k, message: e instanceof AiError ? e.message : String(e).slice(0, 200) }))
    out = { ok: false, error: SHOWN[k] }
  }
  const u = usage as Usage | null
  await rpc('finish_ai', { p_request: request, p_status: status, p_model: u?.model ?? m?.model ?? null, p_input: u?.input ?? null, p_cached: u?.cached ?? null,
    p_output: u?.output ?? null, p_cost: m?.free ? 0 : u?.cost ?? null, p_ms: Date.now() - started })
  return out
}

/** Cookies are SameSite=Lax; this also refuses requests that another site's page sends. */
export async function readBody(req: Request): Promise<unknown> {
  const site = req.headers.get('sec-fetch-site'), origin = req.headers.get('origin')
  const same = site ? site === 'same-origin' : !origin || new URL(origin).host === req.headers.get('host')
  if (!same || Number(req.headers.get('content-length') ?? 0) > 40_000) return null
  return req.json().catch(() => null)
}
export const reply = <T>(r: Result<T>) => Response.json(r, { status: r.ok ? 200 : r.error === 'session' ? 401 : 400, headers: { 'cache-control': 'no-store' } })
