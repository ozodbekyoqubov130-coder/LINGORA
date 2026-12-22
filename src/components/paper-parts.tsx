import type { PaperPart, Table } from '@/lib/types'

/** A reading text. Quoted words can be marked after the paper is finished. */
export function PaperText({ part }: { part: PaperPart }) {
  return (
    <article lang="en" className="grid gap-4 text-[1.0625rem] leading-relaxed">
      {part.title && <h2 className="font-display text-2xl font-semibold leading-tight">{part.title}</h2>}
      {part.paragraphs?.map((p, i) => typeof p === 'string' ? <p key={i}>{p}</p> : <div key={i} className="grid grid-cols-[1.75rem_1fr]"><strong className="text-brand-strong">{p.label}</strong><p>{p.text}</p></div>)}
    </article>
  )
}
export function Script({ part }: { part: PaperPart }) {
  const many = new Set(part.lines?.map((l) => l.who)).size > 1
  return <div lang="en" className="grid gap-2 leading-relaxed">{part.lines?.map((l, i) => <p key={i}>{many && <strong>{l.who}: </strong>}{l.text}</p>)}</div>
}
export function DataTable({ table }: { table: Table }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={table.caption}><table lang="en" className="w-full text-left"><caption className="mb-2 text-left text-ink-soft">{table.caption}</caption>
      <thead><tr className="border-b-2 border-line">{table.head.map((h, i) => (i ? <th key={i} scope="col" className="px-3 py-2">{h}</th> : <td key={i} />))}</tr></thead>
      <tbody>{table.rows.map((r) => <tr key={r[0]} className="border-b border-line">{r.map((x, i) => (i ? <td key={i} className="px-3 py-2">{x}</td> : <th key={i} scope="row" className="py-2 pr-3 font-medium">{x}</th>))}</tr>)}</tbody></table></div>
  )
}
