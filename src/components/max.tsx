'use client'
import { useEffect, useId, useState } from 'react'

export type Mood = 'idle' | 'talking' | 'listening' | 'thinking'
type Mouth = 'rest' | 'small' | 'open' | 'wide' | 'round'

const shapeFor = (c: string): Mouth =>
  'a'.includes(c) ? 'open' : 'eiy'.includes(c) ? 'wide' : 'ouwq'.includes(c) ? 'round' : /[mbp\s,.!?]/.test(c) ? 'rest' : 'small'

/** Walks through the sentence at speaking pace, so the mouth follows its letters. */
function useMouth(line: string) {
  const [at, setAt] = useState({ line: '', i: 0 })
  useEffect(() => {
    if (!line || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let i = 0
    const timer = setInterval(() => setAt({ line, i: (i += 1.5) }), 100)
    return () => clearInterval(timer)
  }, [line])
  if (!line) return 'rest'
  return shapeFor((line[Math.floor(at.line === line ? at.i : 0) % line.length] ?? ' ').toLowerCase())
}

const MOUTH: Record<Mouth, React.ReactNode> = {
  rest: <path d="M106 181q14 9 28 0" fill="none" stroke="#7a3b35" strokeWidth="4" strokeLinecap="round" />,
  small: <path d="M108 179q12-3 24 0-2 9-12 9t-12-9Z" fill="#5b1f24" />,
  open: <><path d="M105 177q15-5 30 0-1 20-15 20t-15-20Z" fill="#5b1f24" /><path d="M108 178.500q12-3 24 0l-1 3.500h-22Z" fill="#fff" /><path d="M112 192q8-5 16 0-3 5-8 5t-8-5Z" fill="#d9686a" /></>,
  wide: <><path d="M102 177q18-4 36 0-3 13-18 13t-18-13Z" fill="#5b1f24" /><path d="M105 178q15-3 30 0l-2 4h-26Z" fill="#fff" /></>,
  round: <ellipse cx="120" cy="183" rx="7.500" ry="8.500" fill="#5b1f24" />,
}

/** Max, Lingora's conversation partner. An original character: curls, full beard, round glasses. */
export function Max({ mood, line = '', className = '' }: { mood: Mood; line?: string; className?: string }) {
  const id = useId()
  const mouth = useMouth(mood === 'talking' ? line : '')
  const look = mood === 'thinking' ? 'translate(4px,-4px)' : 'none'
  return (
    <svg viewBox="0 0 240 240" className={className} data-mood={mood} aria-hidden>
      <defs>
        <clipPath id={`${id}c`}><circle cx="120" cy="120" r="116" /></clipPath>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#efbd93" /><stop offset="1" stopColor="#dc9c71" /></linearGradient>
      </defs>
      <circle cx="120" cy="120" r="116" fill="#16225c" />
      <g clipPath={`url(#${id}c)`}>
        <g fill="none" stroke="#8fa6ff" strokeOpacity=".22" strokeWidth="2">
          {[[36, 60], [204, 60], [28, 150], [212, 150], [120, 6]].map(([x, y]) => <g key={`${x}${y}`} transform={`translate(${x} ${y})`}><rect x="-20" y="-20" width="40" height="40" /><rect x="-20" y="-20" width="40" height="40" transform="rotate(45)" /></g>)}
        </g>
        {/* hoodie */}
        <path d="M28 246q4-38 58-46h68q54 8 58 46Z" fill="#0e9aa7" />
        <path d="M82 202q38 34 76 0l8 6q-46 44-92 0Z" fill="#0b7f8a" />
        <path d="M100 224v22M140 224v22" stroke="#e4eaff" strokeWidth="4" strokeLinecap="round" />
        <g className="animate-sway">
          <path d="M98 184h44v24q-22 18-44 0Z" fill="#c98a61" />
          {/* back curls */}
          <g fill="#3a241b"><circle cx="66" cy="86" r="21" /><circle cx="174" cy="86" r="21" /><circle cx="62" cy="112" r="14" /><circle cx="178" cy="112" r="14" /></g>
          <circle cx="63" cy="136" r="12" fill="#dc9c71" /><circle cx="177" cy="136" r="12" fill="#dc9c71" />
          <path d="M66 108q0-50 54-50t54 50v36q0 62-54 62t-54-62Z" fill={`url(#${id}s)`} />
          {/* beard and moustache */}
          <path d="M65 132q9 12 13 27 17-5 28-1 14 5 28 0 11-4 28 1 4-15 13-27 5 82-55 84-60-2-55-84Z" fill="#4a2e22" />
          <path d="M120 162q-13-8-27 5 14 7 27 1 13 6 27-1-14-13-27-5Z" fill="#3a241b" />
          <path d="M99 176q21-7 42 0 0 20-21 22-21-2-21-22Z" fill="#e2a57c" />
          {MOUTH[mouth]}
          {/* front curls */}
          <g fill="#4a2e22"><circle cx="78" cy="72" r="18" /><circle cx="101" cy="58" r="21" /><circle cx="130" cy="55" r="22" /><circle cx="158" cy="68" r="19" /><circle cx="90" cy="84" r="11" /><circle cx="118" cy="78" r="13" /><circle cx="146" cy="82" r="11" /></g>
          <g fill="none" stroke="#6b4634" strokeWidth="3" strokeLinecap="round"><path d="M92 56q8-10 18-5" /><path d="M122 50q10-9 20 0" /><path d="M152 64q8-5 13 3" /><path d="M72 72q3-9 12-8" /></g>
          <path d="M120 128q-5 16-7 20 6 6 14 0" fill="none" stroke="#c07f55" strokeWidth="4" strokeLinecap="round" />
          {/* brows, eyes, glasses */}
          <g fill="none" stroke="#3a241b" strokeWidth="6" strokeLinecap="round" className="transition-transform duration-300" style={{ transform: mood === 'listening' ? 'translateY(-4px)' : 'none' }}>
            <path d="M82 107q12-7 24-1" /><path d="M134 106q12-6 24 1" />
          </g>
          <g className="animate-blink">
            <ellipse cx="95" cy="127" rx="9.500" ry="8.500" fill="#fff" /><ellipse cx="145" cy="127" rx="9.500" ry="8.500" fill="#fff" />
            <g className="transition-transform duration-300" style={{ transform: look }}><circle cx="96" cy="127" r="5.500" fill="#2c4a3a" /><circle cx="144" cy="127" r="5.500" fill="#2c4a3a" /><circle cx="98" cy="125" r="1.800" fill="#fff" /><circle cx="146" cy="125" r="1.800" fill="#fff" /></g>
          </g>
          <g fill="#fff" fillOpacity=".1" stroke="#e9a21b" strokeWidth="4"><circle cx="95" cy="128" r="18" /><circle cx="145" cy="128" r="18" /><path d="M113 126q7-5 14 0M77 126l-12-3M163 126l12-3" fill="none" /></g>
        </g>
      </g>
      {mood === 'listening' && <circle cx="120" cy="120" r="115" fill="none" stroke="#2cc0cc" strokeWidth="6" className="animate-pulse" />}
    </svg>
  )
}
