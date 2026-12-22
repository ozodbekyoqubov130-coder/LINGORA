import type { ComponentProps, ReactNode } from 'react'

const BUTTON = {
  primary: 'bg-brand text-white hover:bg-[#1c3fce] dark:bg-[#3d63f5] dark:hover:bg-[#2b54f0]',
  secondary: 'border border-line bg-surface text-ink hover:border-brand hover:text-brand-strong',
  light: 'bg-white text-[#0c1640] hover:bg-[#e4eaff]',
  quiet: 'text-brand-strong hover:bg-brand-tint',
}
export function buttonClass(variant: keyof typeof BUTTON = 'primary', extra = '') {
  return `inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 py-2.5 text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON[variant]} ${extra}`
}

export function Button({ variant, className, busy, children, disabled, ...props }: ComponentProps<'button'> & { variant?: keyof typeof BUTTON; busy?: boolean }) {
  return (
    <button type="button" {...props} disabled={disabled || busy} aria-busy={busy || undefined} className={buttonClass(variant, className)}>
      {busy && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  )
}

export function Card({ className = '', ...props }: ComponentProps<'section'>) {
  return <section {...props} className={`rounded-card border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`} />
}

export const inputClass = 'min-h-12 w-full rounded-control border border-line bg-surface px-4 text-base text-ink placeholder:text-ink-soft aria-invalid:border-wrong'

export function Field({ label, hint, error, id, children }: { label: string; hint?: string; error?: string; id: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium">{label}</label>
      {children}
      {(error || hint) && <p id={`${id}-note`} className={`text-sm ${error ? 'font-medium text-wrong' : 'text-ink-soft'}`}>{error ?? hint}</p>}
    </div>
  )
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: ReactNode }) {
  const c = { info: 'bg-brand-tint', error: 'bg-wrong-tint text-wrong', success: 'bg-right-tint text-(--right)' }[tone]
  return <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-control px-4 py-3 ${c}`}>{children}</p>
}

export function Bar({ value, label, className = 'bg-brand' }: { value: number; label: string; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-sunken">
      <div className={`h-full rounded-full transition-[width] duration-500 ${className}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

/** Radio or checkbox drawn as a full-width card. */
export function Option({ children, hint, mark, ...input }: ComponentProps<'input'> & { hint?: ReactNode; mark?: 'right' | 'wrong' }) {
  const tone = mark === 'right' ? 'border-right! bg-right-tint!' : mark === 'wrong' ? 'border-wrong! bg-wrong-tint!' : ''
  return (
    <label className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-control border border-line bg-surface px-4 py-3 transition-colors hover:border-brand has-checked:border-brand has-checked:bg-brand-tint has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-violet has-disabled:cursor-default ${tone}`}>
      <input {...input} className="size-5 shrink-0 accent-brand focus-visible:outline-none" />
      <span className="min-w-0"><span className="font-medium">{children}</span>{hint && <span className="block text-sm text-ink-soft">{hint}</span>}</span>
    </label>
  )
}
