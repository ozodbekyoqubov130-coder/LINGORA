import type { Messages } from 'next-intl'

// Only texts that browser code uses are sent to the browser. src/i18n/client.test.ts checks both lists.
const OPEN = ['nav', 'common', 'errors', 'auth', 'landing', 'lesson', 'levels'] as const
const SERVER = ['meta', 'result', 'learn', 'plan', 'progress', 'wordTopics', 'grammar', 'hub', 'ielts', 'missions', 'legal'] as const

/** Public pages: landing, sign-in, legal. */
export const openMessages = (m: Messages) => Object.fromEntries(OPEN.map((k) => [k, m[k]])) as Partial<Messages>
/** Signed-in pages. The admin panel adds its own texts. */
export const learnerMessages = (m: Messages) => Object.fromEntries(Object.entries(m).filter(([k]) => k !== 'admin' && !(SERVER as readonly string[]).includes(k))) as Partial<Messages>
