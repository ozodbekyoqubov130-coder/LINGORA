import type { z } from 'zod'

/** What every text provider must offer. Prompts, schemas and quotas live outside it, so a provider can be swapped. */
export interface LanguageModel {
  /** Shown to learners when they agree to use AI features. */
  provider: string
  model: string
  /** True when requests cost nothing. */
  free: boolean
  /** Yields pieces of the reply. Throws AiError when no usable reply comes. */
  stream(req: { system: string; messages: Turn[]; signal?: AbortSignal; onUsage: (u: Usage) => void }): AsyncGenerator<string>
  /** One answer that matches the schema. `messages` replaces `prompt` for a conversation; `quick` asks for less thinking. */
  object<T>(req: { system: string; prompt: string; messages?: Turn[]; schema: z.ZodType<T>; maxTokens: number; quick?: boolean; signal?: AbortSignal; onUsage: (u: Usage) => void }): Promise<T>
}
export type Turn = { role: 'user' | 'assistant'; content: string }
/** `cost` in US dollars, or null when the model's price is not known. */
export type Usage = { model: string; input: number; cached: number; output: number; cost: number | null }

export type AiErrorKind = 'refused' | 'busy' | 'quota' | 'failed'
export class AiError extends Error {
  kind: AiErrorKind
  constructor(kind: AiErrorKind, message: string) { super(message); this.kind = kind }
}
