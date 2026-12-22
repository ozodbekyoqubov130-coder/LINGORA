import 'server-only'
import { anthropicModel } from './anthropic'
import { geminiModel } from './gemini'
import type { LanguageModel } from './model'

let model: LanguageModel | null | undefined
/** The configured text model, or null when this deployment has no key. To add a provider, implement LanguageModel and choose it here.
 *  Anthropic is paid and is used only when AI_PROVIDER asks for it. */
export function languageModel(): LanguageModel | null {
  if (model === undefined) {
    const { AI_PROVIDER, ANTHROPIC_API_KEY, AI_MODEL, GEMINI_API_KEY, GEMINI_MODEL } = process.env
    model = AI_PROVIDER === 'anthropic' ? (ANTHROPIC_API_KEY ? anthropicModel(ANTHROPIC_API_KEY, AI_MODEL || 'claude-opus-5-6') : null)
      : GEMINI_API_KEY ? geminiModel(GEMINI_API_KEY, GEMINI_MODEL || 'gemini-3.5-flash-lite') : null
  }
  return model
}
