// Three original scenes to describe. The label names only the place, so the learner does the describing.
const person = (x: number, y: number, body: string, hair = '#3b2a20', skin = '#e0ac82') => (
  <g transform={`translate(${x} ${y})`}><circle cy={-46} r={11} fill={skin} /><path d="M-11-48a11 11 0 0 1 22 0q-11-7-22 0" fill={hair} /><path d="M-13 0v-22q0-12 13-12t13 12V0z" fill={body} /><path d="M-7 0v24M7 0v24" stroke="#27304f" strokeWidth={8} strokeLinecap="round" /></g>
)
const tree = (x: number, y: number, s = 1) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-6 0v-50h12V0z" fill="#8a5a36" /><circle cy={-78} r={38} fill="#3f9a5f" /><circle cx={-24} cy={-60} r={22} fill="#4aa96b" /><circle cx={24} cy={-60} r={22} fill="#378a54" /></g>

function Park() {
  return <>
    <path d="M0 0h480v300H0z" fill="#bfe3ff" /><circle cx={420} cy={46} r={24} fill="#ffd35c" /><path d="M0 170q120-30 240 0t240 0v130H0z" fill="#8fd18a" /><ellipse cx={360} cy={245} rx={90} ry={26} fill="#6db8e8" />
    <path d="M335 240q8-14 20-4l10-8v10q10 8-4 10h-20q-8 0-6-8z" fill="#fff" /><path d="M365 229l8 3-8 3z" fill="#f0912d" />
    {tree(80, 210, 1.15)}
    <path d="M110 226h86M110 214h86M118 226v18M188 226v18" stroke="#9c6235" strokeWidth={7} strokeLinecap="round" />{person(150, 214, '#d9574a')}<path d="M136 192l14 5 14-5v14l-14 5-14-5z" fill="#fff" stroke="#27304f" strokeWidth={2} />
    {person(270, 218, '#f0a93a', '#1f1a17')}<path d="M280 196Q320 130 350 78" stroke="#555" fill="none" strokeWidth={1.5} /><path d="M350 48l16 18-16 26-16-26z" fill="#8b5cf6" /><path d="M350 92q-8 12 2 20t-2 18" stroke="#8b5cf6" fill="none" strokeWidth={3} />
    <g transform="translate(222 262)"><ellipse rx={20} ry={9} fill="#7a4b2c" /><circle cx={22} cy={-9} r={8} fill="#7a4b2c" /><path d="M-18-3q-12-6-10-16" stroke="#7a4b2c" strokeWidth={4} fill="none" /><path d="M-12 6v10M12 6v10" stroke="#7a4b2c" strokeWidth={4} /></g>
  </>
}
function Kitchen() {
  return <>
    <path d="M0 0h480v210H0z" fill="#fff1d6" /><path d="M0 210h480v90H0z" fill="#d9b48a" />
    <path d="M40 30h120v90H40z" fill="#bfe3ff" stroke="#fff" strokeWidth={8} /><path d="M100 30v90" stroke="#fff" strokeWidth={6} /><path d="M46 116V96l22-22 22 20 28-30 36 32v20z" fill="#7fa7c9" />
    <circle cx={230} cy={62} r={26} fill="#fff" stroke="#27304f" strokeWidth={5} /><path d="M230 62V46M230 62l12 8" stroke="#27304f" strokeWidth={4} strokeLinecap="round" />
    <path d="M320 130h140v110H320z" fill="#9aa5bd" /><path d="M336 160h108v62H336z" fill="#4b5675" /><path d="M350 96h52v34h-52zM344 96h64" fill="#d9574a" stroke="#a73a30" strokeWidth={4} /><path d="M362 84q-6-12 2-20M384 84q-6-12 2-20" stroke="#b9c0d0" strokeWidth={4} fill="none" strokeLinecap="round" />
    {person(268, 214, '#2f8f83', '#1f1a17')}<path d="M280 190l62-52" stroke="#e0ac82" strokeWidth={8} strokeLinecap="round" />
    <path d="M30 214h200v14H30zM48 228v58M212 228v58" fill="#a56a3c" stroke="#a56a3c" strokeWidth={6} /><path d="M70 192h62q-4 22-31 22t-31-22z" fill="#4f7bf5" /><circle cx={86} cy={186} r={10} fill="#d9574a" /><circle cx={104} cy={182} r={11} fill="#f0a93a" /><circle cx={120} cy={187} r={9} fill="#6cbf57" />
    <path d="M160 192h24v22h-24zM184 197q12 0 0 12" fill="#fff" stroke="#27304f" strokeWidth={3} /><ellipse cx={205} cy={211} rx={14} ry={5} fill="#e8c78f" />
    <g transform="translate(410 272)"><ellipse rx={26} ry={14} fill="#4b4b55" /><circle cx={-24} cy={-10} r={11} fill="#4b4b55" /><path d="M-33-16l2-11 8 6zM-17-17l5-9 3 11z" fill="#4b4b55" /><path d="M24 0q18-4 14-20" stroke="#4b4b55" strokeWidth={6} fill="none" strokeLinecap="round" /></g>
  </>
}
function Street() {
  return <>
    <path d="M0 0h480v300H0z" fill="#aeb9cc" /><path d="M0 60h130v160H0z" fill="#d98d6a" /><path d="M18 80h34v38H18zM76 80h34v38H76z" fill="#ffe9a8" /><path d="M10 150h110v70H10z" fill="#7b4a34" /><path d="M20 160h56v44H20z" fill="#ffe9a8" /><path d="M4 138h122l-8 18H12z" fill="#2f8f83" /><text x={65} y={134} textAnchor="middle" fontSize={16} fontWeight={700} fill="#fff">BAKERY</text>
    <path d="M330 30h150v190H330z" fill="#8ea0c4" /><path d="M350 52h30v34h-30zM400 52h30v34h-30zM350 106h30v34h-30zM400 106h30v34h-30z" fill="#dce7ff" />
    <path d="M0 220h480v18H0z" fill="#cfd5e0" /><path d="M0 238h480v62H0z" fill="#4b5263" /><path d="M20 270h50M110 270h50M200 270h50M290 270h50M380 270h50" stroke="#fff" strokeWidth={5} />
    <path d="M214 90v130M206 90h60v24h-60z" stroke="#27304f" strokeWidth={5} fill="#4f7bf5" /><text x={236} y={108} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fff">BUS</text>
    {person(160, 202, '#8b5cf6')}<path d="M120 140q40-44 80 0z" fill="#d9574a" /><path d="M160 116v66" stroke="#27304f" strokeWidth={3} />
    {person(270, 202, '#3d8a5a', '#8a8a8a')}<path d="M284 188h22v26h-22z" fill="#b5793f" /><path d="M289 188q6-12 12 0" stroke="#7b4a34" strokeWidth={3} fill="none" />
    <path d="M330 232h130v44H330z" fill="#f0c33a" /><path d="M342 206h96l12 26H332z" fill="#f0c33a" /><path d="M352 212h34v18h-36zM392 212h38l8 18h-46z" fill="#dce7ff" /><circle cx={360} cy={278} r={13} fill="#1f2430" /><circle cx={432} cy={278} r={13} fill="#1f2430" />
    {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${(i * 73) % 480} ${(i * 47) % 200}l-5 16`} stroke="#fff" strokeOpacity={0.75} strokeWidth={2} />)}
  </>
}
const SCENES: Record<string, () => React.ReactNode> = { park: Park, kitchen: Kitchen, street: Street }
export function Scene({ id, label }: { id: string; label: string }) {
  return <svg viewBox="0 0 480 300" role="img" aria-label={label} className="w-full rounded-card border border-line">{SCENES[id]()}</svg>
}
