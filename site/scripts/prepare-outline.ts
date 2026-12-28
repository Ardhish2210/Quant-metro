import { readFileSync, writeFileSync } from 'node:fs'
import { phases } from '../content/lessons.ts'
import { glossary } from '../content/reference.ts'

// The map and progress pages need titles, not the full lessons, so they load this small list instead.
const file = new URL('../content/outline.ts', import.meta.url)
const outline = phases.map(({ title, duration, lessons }) => ({
  title, duration, lessons: lessons.map(({ id, title, phase, lab }) => ({ id, title, phase, lab })),
}))
const text = `// Written by scripts/prepare-outline.ts. Do not edit. Run "npm run outline" after changing a title or a term.
import type { Outline } from './model.ts'

export const outline: Outline[] = ${JSON.stringify(outline, null, 1)}

export const terms = ${JSON.stringify(glossary.map(([term]) => term))}
`
let old = ''
try { old = readFileSync(file, 'utf8') } catch { /* First run. */ }
if (process.argv.includes('--check')) {
  if (old !== text) {
    console.error('content/outline.ts is out of date. Run "npm run outline".')
    process.exitCode = 1
  }
} else if (old !== text) writeFileSync(file, text)
