// The Lingora motif: an eight-pointed star (khatam) from Central Asian tilework.
// A star lights up when something has been learned, so the pattern is always real progress.

function starPath(cx: number, cy: number, r: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8
    const d = i % 2 ? r * 0.7654 : r
    return `${i ? 'L' : 'M'}${(cx + d * Math.sin(a)).toFixed(2)} ${(cy - d * Math.cos(a)).toFixed(2)}`
  }).join('') + 'Z'
}
const UNIT_STAR = starPath(12, 12, 11.5)
const TONES = ['var(--brand)', 'var(--violet)', 'var(--tile)']

export function Star({ className = '', filled = true, children }: { className?: string; filled?: boolean; children?: React.ReactNode }) {
  return (
    <span className={`relative inline-grid shrink-0 place-items-center ${className}`}>
      <svg viewBox="0 0 24 24" aria-hidden className="absolute inset-0 size-full">
        <path d={UNIT_STAR} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filled ? 0 : 1.5} strokeLinejoin="round" />
      </svg>
      {children && <span className="relative">{children}</span>}
    </span>
  )
}

/** `order` lists the cells (row by row) in the sequence they light up. */
export function Mosaic({ cols, rows, lit, order, className = '' }: { cols: number; rows: number; lit: number; order?: number[]; className?: string }) {
  const cells = order ?? Array.from({ length: cols * rows }, (_, i) => i)
  const on = new Set(cells.slice(0, lit))
  return (
    <svg viewBox={`0 0 ${cols * 40} ${rows * 40}`} className={className} aria-hidden>
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = (i % cols) * 40 + 20
        const y = Math.floor(i / cols) * 40 + 20
        return (
          <g key={i}>
            <path d={starPath(x, y, 19.4)} fill="none" stroke="currentColor" strokeOpacity={0.28} strokeWidth={1} />
            {on.has(i) && (
              <g className="animate-light">
                <path d={starPath(x, y, 19.4)} fill={TONES[(i + Math.floor(i / cols)) % 3]} />
                <path d={starPath(x, y, 8)} fill="#fff" fillOpacity={0.9} />
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** `compact` keeps only the mark on phones; the name stays readable for assistive technology. */
export function Logo({ className = '', compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight ${className}`}>
      {/* A star tile with a speech tail. */}
      <svg viewBox="0 0 28 28" className="size-8" aria-hidden>
        <path d="M4 27 L6 17 L14 23 Z" fill="var(--violet)" />
        <path d={starPath(14, 13, 12.5)} fill="var(--brand)" />
        <path d={starPath(14, 13, 4.8)} fill="#fff" />
      </svg>
      <span className={compact ? 'max-sm:sr-only' : undefined}>Lingora</span>
    </span>
  )
}
