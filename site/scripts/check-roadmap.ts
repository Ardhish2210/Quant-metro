import { readFileSync } from 'node:fs'
import { labNames, type BuildId, type Question, type Reading } from '../content/model.ts'
import { books, resources, quotes } from '../content/reference.ts'
import { strategies } from '../content/strategies.ts'
import { phases } from '../content/lessons.ts'

const roadmap = new URL('../../src/trading_quant_roadmap.md', import.meta.url)
const lines = readFileSync(roadmap, 'utf8').split(/\r?\n/).map(line => line.trim())
const errors: string[] = []
const text = (value: unknown) => typeof value === 'string' && value.trim().length > 0

function unique(ids: Set<string>, id: string, kind: string) {
  if (!text(id) || ids.has(id)) errors.push(`Missing or duplicate ${kind} ID: ${id}`)
  ids.add(id)
}

function question(q: Question, context: string) {
  if (q?.length !== 4 || !q.every(text) || q[1].trim() === q[2].trim())
    errors.push(`${context}: invalid question or identical answers`)
}

function link(url: string, context: string) {
  if (!URL.canParse(url) || !/^https:\/\//.test(url) || /[\s\\]|%(?![\da-f]{2})/i.test(url))
    errors.push(`${context}: invalid URL ${url}`)
}

function reading(item: Reading, context: string) {
  if (item?.length !== 3 || !item.every(text)) errors.push(`${context}: incomplete reading`)
  else link(item[1], context)
}

for (const item of [...books, ...resources]) reading(item, item[0])
for (const quote of quotes) {
  link(quote.url, quote.term)
  link(quote.licenceUrl, quote.term)
}

// The build table has a different order from the strategy catalogue.
const buildOrder: BuildId[] = ['ma', 'rsi', 'high', 'donchian', 'pairs']
const strategyIds = new Set<string>()
const builds = new Set<string>()
for (const strategy of strategies) {
  unique(strategyIds, strategy.id, 'strategy')
  question(strategy.check, strategy.id)
  if (strategy.build !== undefined) {
    unique(builds, strategy.build, 'strategy build')
    if (!buildOrder.includes(strategy.build) || strategy.id !== strategy.build)
      errors.push(`${strategy.id}: unexpected strategy build ${strategy.build}`)
  }
}

const lessonIds = new Set<string>()
const labs = new Set<string>()
const lessons = phases.flatMap(p => p.lessons)
for (const [index, phase] of phases.entries()) {
  const { task, checklist, model } = phase.mission
  if (!phase.lessons.length || ![phase.title, phase.summary, phase.duration, task, model].every(text)
      || !checklist.length || !checklist.every(text)) errors.push(`Phase ${index}: incomplete phase or mission`)
  for (const lesson of phase.lessons) {
    const { id, lab, build, quiz, lines: refs } = lesson
    unique(lessonIds, id, 'lesson')
    if (lesson.phase !== index) errors.push(`${id}: expected phase ${index}`)
    if (!Object.hasOwn(labNames, lab)) errors.push(`${id}: unknown lab ${lab}`)
    labs.add(lab)
    if (build !== undefined && !builds.has(build)) errors.push(`${id}: unknown build ${build}`)
    if (!lesson.explain.length || ![lesson.title, lesson.hook, ...lesson.explain, lesson.tryIt,
      lesson.formula, lesson.example, lesson.deeper, lesson.trap, lesson.recall].every(text))
      errors.push(`${id}: incomplete lesson`)
    if (quiz?.length !== 3) errors.push(`${id}: expected three quiz questions`)
    else quiz.forEach((q, i) => question(q, `${id} quiz ${i + 1}`))
    reading(lesson.reading, id)
    if (!refs.length || new Set(refs).size !== refs.length) errors.push(`${id}: missing or duplicate lines`)
    for (const n of refs) {
      if (!Number.isInteger(n) || !lines[n - 1] || /^---$|^\|[-: |]+\|$/.test(lines[n - 1]))
        errors.push(`${id}: invalid roadmap line ${n}`)
    }
  }
}
for (const lab of Object.keys(labNames)) if (!labs.has(lab)) errors.push(`Unused lab: ${lab}`)

const normal = (s: string) => s.toLowerCase().replaceAll('&', 'and')
const title = (s: string) => normal(s.split(' — ')[0].split(' (')[0])
const catalogue = [...books, ...resources].map(([name]) => title(name))
const aliases = new Map([['andrew ng', 'coursera'], ['yfinance', 'yfinance on pypi'], ['aqr', 'aqr research library']])
const required = new Set<number>()
let phaseIndex: number | undefined
let overviewRows = 0
let buildRows = 0
let bookRows = 0
for (const [i, line] of lines.entries()) {
  const n = i + 1
  if (line.startsWith('## ')) {
    const match = line.match(/^## Phase (\d+)/)
    phaseIndex = match ? Number(match[1]) : undefined
  }
  if (!line || /^(#|---$|Resources:$|\*\*[^*]+:\*\*$|\*[^*]+\*$)/.test(line)) continue
  if (line.startsWith('|')) {
    if (/^\|[-: |]+\|$/.test(line) || lines[i + 1]?.startsWith('|---')) continue
    const [, number, name, duration] = line.split('|').map(cell => cell.trim())
    if (phaseIndex === undefined) {
      const phase = phases[overviewRows++]
      if (!phase || Number(number) !== overviewRows - 1 || title(name) !== normal(phase.title)
          || duration !== phase.duration) errors.push(`Line ${n}: phase overview mismatch`)
      continue
    }
    const build = buildOrder[buildRows++]
    const matches = phases[phaseIndex]?.lessons.filter(l => l.build === build)
    if (!build || Number(number) !== buildRows || matches?.length !== 1 || !matches[0].lines.includes(n))
      errors.push(`Line ${n}: expected one ${build} build lesson`)
  }
  const reference = line.match(/^(?:-|\d+\.) \[([^\]]+)\]\(/)
  if (reference) {
    const key = title(reference[1])
    if (line.startsWith('-')) {
      if (!catalogue.includes(aliases.get(key) ?? key)) {
        if (/^quantstart( blog)?$/.test(key)) console.warn(`Line ${n}: ${key} not in supplemental catalogue`)
        else errors.push(`Line ${n}: missing reference ${reference[1]}`)
      }
    } else if (title(books[bookRows++]?.[0] ?? '') !== key || parseInt(line, 10) !== bookRows)
      errors.push(`Line ${n}: reading order mismatch`)
    continue
  }
  required.add(n)
  if (!lessons.some(l => l.lines.includes(n) && (phaseIndex === undefined || l.phase === phaseIndex)))
    errors.push(`Uncovered line ${n}: ${line}`)
}
if (overviewRows !== phases.length) errors.push('Phase overview count mismatch')
if (buildRows !== buildOrder.length) errors.push('Build table count mismatch')
if (bookRows !== 12) errors.push('Expected the top 12 books in reading order')
for (const lesson of lessons) {
  if (!lesson.lines.some(n => required.has(n))) errors.push(`${lesson.id}: no roadmap content line`)
}

if (errors.length) {
  for (const error of errors) console.error(error)
  process.exitCode = 1
} else {
  console.log(`${phases.length} phases, ${lessons.length} lessons, ${required.size} lesson content lines, ` +
    `${labs.size} labs, ${buildRows} builds, ${strategies.length} strategies checked`)
}
