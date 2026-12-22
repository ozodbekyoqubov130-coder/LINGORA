import 'server-only'
import { anthropicModel } from './anthropic'
import type { LanguageModel } from './model'

let model: LanguageModel | null | undefined
/** The configured text model, or null when this deployment has no key. To add a provider, implement LanguageModel and choose it here. */
export function languageModel(): LanguageModel | null {
  if (model === undefined) {
    const key = process.env.ANTHROPIC_API_KEY
    model = key ? anthropicModel(key, process.env.AI_MODEL || 'claude-opus-5-6') : null
  }
  return model
}
