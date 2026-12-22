import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { learnerMessages, openMessages } from './client.ts'

const load = (l: string) => JSON.parse(readFileSync(new URL(`../../messages/${l}.json`, import.meta.url), 'utf8'))
const uz = load('uz')
const dir = new URL('../', import.meta.url)
const files = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => f.endsWith('.tsx')).map((f) => ({ f, s: readFileSync(new URL(f, dir), 'utf8') })).filter((x) => x.s.startsWith("'use client'"))
const spaces = (s: string) => new Set([...s.matchAll(/useTranslations\('(\w+)'\)|['`](\w+)\.[\w$]/g)].map((m) => m[1] ?? m[2]).filter((k) => k in uz))

test('browser components find their texts on signed-in pages', () => {
  const sent = Object.keys(learnerMessages(uz))
  for (const { f, s } of files) for (const k of spaces(s)) if (k !== 'admin') assert.ok(sent.includes(k), `${f} uses ${k}`)
})
test('browser components on public pages find their texts', () => {
  const sent = Object.keys(openMessages(uz)), pages = ['components/auth-form.tsx', 'components/chrome.tsx', 'components/try-it.tsx', 'components/google.tsx', 'app/[locale]/error.tsx']
  for (const { f, s } of files.filter((x) => pages.includes(x.f))) for (const k of spaces(s)) assert.ok(sent.includes(k), `${f} uses ${k}`)
})
test('the three languages have the same texts with the same placeholders', () => {
  const flat = (o: object, p = ''): [string, string][] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[p + k, v] as [string, string]] : flat(v, `${p}${k}.`)))
  const holes = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]).filter((x) => !/^\d|^[#]/.test(x)))].filter((x) => /^(n|total|name|date|email|min|level|skill|m|aim|joined|back|pct)$/.test(x)).sort().join()
  const en = new Map(flat(load('en')))
  for (const l of ['uz', 'ru']) {
    const other = new Map(flat(load(l)))
    assert.deepEqual([...other.keys()].sort(), [...en.keys()].sort(), l)
    for (const [k, v] of other) assert.equal(holes(v), holes(en.get(k)!), `${l} ${k}`)
  }
})
