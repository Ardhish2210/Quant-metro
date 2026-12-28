import { phases } from '../content/lessons.ts'
import type { Scene } from '../content/model.ts'
import { strategies } from '../content/strategies.ts'

// Pass phase numbers, lesson IDs or strategy IDs to check only those.
const only = process.argv.slice(2)
const problems: string[] = []
const between = (n: number, low: number, high: number) => n >= low && n <= high
const syllables = (word: string) =>
  Math.max(1, (word.toLowerCase().replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length)

// Flesch-Kincaid grade with a simple syllable count. Good enough to compare lessons with each other.
function measure(text: string) {
  const words = text.match(/[A-Za-z’']+/g) ?? []
  const perSentence = words.length / ((text.match(/[.!?](\s|$)/g) ?? []).length || 1)
  const sounds = words.reduce((sum, word) => sum + syllables(word), 0)
  return { count: words.length, perSentence, grade: 0.39 * perSentence + 11.8 * sounds / words.length - 15.59 }
}

function complete(id: string, fields: Record<string, unknown>) {
  const filled = (value: unknown): boolean => Array.isArray(value)
    ? value.length > 0 && value.every(filled)
    : typeof value === 'string' && value.trim().length > 0
  const missing = Object.keys(fields).filter(key => !filled(fields[key]))
  if (missing.length) problems.push(`${id}: missing or empty ${missing.join(', ')}`)
  return !missing.length
}

function sceneIssues(scene: Scene) {
  if (!scene?.kind || !Array.isArray(scene.frames)) return ['scene: missing kind or frames']
  const issues: string[] = []
  const need = (ok: boolean, message: string) => { if (!ok) issues.push(`scene: ${message}`) }
  need(between(scene.frames.length, 3, 6), 'use 3 to 6 frames')
  for (const { say } of scene.frames) need(between(say?.trim().length ?? 0, 1, 110), `caption is empty or over 110 characters: ${say}`)
  switch (scene.kind) {
    case 'flow':
      need(between(scene.nodes.length, 2, 6) && scene.nodes.every(n => n.length <= 24), 'use 2 to 6 boxes with names up to 24 characters')
      need(scene.frames.every(f => scene.nodes[f.at] !== undefined), 'a frame points at a missing box')
      break
    case 'bars':
      need(between(scene.labels.length, 2, 7), 'use 2 to 7 bars')
      need(scene.frames.every(f => f.values.length === scene.labels.length && f.values.every(Number.isFinite)), 'values must match the labels')
      break
    case 'line': {
      const size = scene.series[0]?.[1].length ?? 0
      need(between(scene.series.length, 1, 3) && between(size, 8, 120), 'use 1 to 3 lines with 8 to 120 points')
      need(scene.series.every(([, points]) => points.length === size && points.every(Number.isFinite)), 'lines must have the same number of points')
      need(scene.frames.every(f => Number.isInteger(f.to) && between(f.to, 1, size)), 'a frame goes past the end of the line')
      need(scene.frames.every(f => (f.marks ?? []).every(([, point]) => between(point, 1, f.to))), 'a flag sits on a point that is not drawn yet')
      break
    }
    case 'candle':
      need(between(scene.ticks.length, 6, 60), 'use 6 to 60 prices')
      need(scene.frames.every(f => Number.isInteger(f.to) && between(f.to, 1, scene.ticks.length)), 'a frame goes past the last price')
      break
    case 'book': {
      const prices = (f: typeof scene.frames[number]) => [...f.bids, ...f.asks].map(([price]) => price).join()
      need(scene.frames.every(f => between(f.bids.length, 1, 4) && between(f.asks.length, 1, 4)), 'use 1 to 4 prices on each side')
      need(scene.frames.every(f => prices(f) === prices(scene.frames[0])), 'keep the same prices in every frame')
      break
    }
    case 'dots': {
      const totals = scene.frames.map(f => f.counts.reduce((sum, n) => sum + n, 0))
      need(scene.frames.every(f => f.counts.length === scene.labels.length && f.counts.every(n => Number.isInteger(n) && n >= 0)), 'counts must match the labels')
      need(totals.every(t => t === totals[0]) && between(totals[0], 1, 100), 'keep the same total in every frame, at most 100')
      break
    }
    case 'windows':
      need(between(scene.cells, 6, 30), 'use 6 to 30 blocks')
      need(scene.frames.every(f => [f.train, f.test, f.gap ?? f.test].every(([from, to]) => from >= 0 && from < to && to <= scene.cells)), 'a window is outside the blocks')
      break
    case 'scatter':
      need(between(scene.points.length, 6, 60), 'use 6 to 60 points')
      need(scene.frames.every(f => between(f.show, 0, scene.points.length)), 'a frame shows more points than there are')
      break
    case 'grid':
      need(between(scene.rows.length, 1, 5) && between(scene.cols.length, 1, 5), 'use up to 5 rows and 5 columns')
      need(scene.frames.every(f => f.cells.length === scene.rows.length && f.cells.every(row => row.length === scene.cols.length)), 'numbers must fill the table')
  }
  return issues
}

for (const [index, phase] of phases.entries()) {
  const lessons = phase.lessons.filter(l => !only.length || only.includes(String(index)) || only.includes(l.id))
  const results: ReturnType<typeof measure>[] = []
  for (const lesson of lessons) {
    const { story, words, steps, formulaWords, walkthrough, realLife, recap, scene } = lesson
    if (!complete(lesson.id, { story, words, steps, formulaWords, walkthrough, realLife, recap })) continue
    const report = (message: string) => problems.push(`${lesson.id}: ${message}`)
    const paragraphs = [story, ...lesson.explain, ...steps.map(([, text]) => text), ...lesson.deeper.split('\n\n')]
    const result = measure([lesson.hook, ...paragraphs, ...walkthrough, lesson.example, realLife, lesson.trap, ...recap].join(' '))
    results.push(result)
    if (result.count < 650) report(`only ${result.count} words, aim for 700 to 1,000`)
    if (result.perSentence > 13) report(`${result.perSentence.toFixed(1)} words per sentence, keep it under 13`)
    if (result.grade > 6.5) report(`reading grade ${result.grade.toFixed(1)}, keep it under 6.5`)
    if (!between(lesson.explain.length, 3, 4)) report('use 3 or 4 explain paragraphs')
    if (!between(words.length, 3, 8)) report('list 3 to 8 words')
    if (!between(steps.length, 4, 7)) report('use 4 to 7 steps')
    if (!between(walkthrough.length, 3, 7)) report('use 3 to 7 walkthrough lines')
    if (!between(recap.length, 3, 5)) report('use 3 to 5 recap lines')
    for (const text of paragraphs) if (measure(text).count > 95) report(`split this long paragraph: ${text.slice(0, 50)}…`)
    for (const list of [lesson.explain, words.map(([w]) => w), steps.map(([t]) => t), walkthrough, recap]) {
      if (new Set(list).size !== list.length) report('the same line appears twice in one list')
    }
    sceneIssues(scene).forEach(report)
  }
  if (results.length) {
    const average = (key: 'count' | 'grade') => results.reduce((sum, r) => sum + r[key], 0) / results.length
    console.log(`Phase ${index}: ${results.length} of ${lessons.length} rewritten, ${Math.round(average('count'))} words each, reading grade ${average('grade').toFixed(1)}`)
  }
}
const library = strategies.filter(s => !only.length || only.includes('strategies') || only.includes(s.id))
const written: ReturnType<typeof measure>[] = []
for (const s of library) {
  const { story, formulaWords, walkthrough, scene } = s
  if (!complete(s.id, { story, formulaWords, walkthrough, steps: s.steps })) continue
  const report = (message: string) => problems.push(`${s.id}: ${message}`)
  const paragraphs = [s.idea, story, ...s.why, ...s.steps.map(([, text]) => text), s.failure, s.costs, s.mistake]
  const result = measure([...paragraphs, ...walkthrough].join(' '))
  written.push(result)
  if (result.count < 330) report(`only ${result.count} words, aim for 350 to 600`)
  if (result.perSentence > 13) report(`${result.perSentence.toFixed(1)} words per sentence, keep it under 13`)
  if (result.grade > 6.5) report(`reading grade ${result.grade.toFixed(1)}, keep it under 6.5`)
  if (s.why.length !== 2) report('use 2 paragraphs for why')
  if (!between(s.steps.length, 4, 6)) report('use 4 to 6 steps')
  if (!between(walkthrough.length, 3, 6)) report('use 3 to 6 walkthrough lines')
  if (measure(s.idea).count > 25) report('keep the idea to 25 words')
  sceneIssues(scene).forEach(report)
}
if (written.length) {
  const average = (key: 'count' | 'grade') => written.reduce((sum, r) => sum + r[key], 0) / written.length
  console.log(`Strategies: ${written.length} of ${library.length} rewritten, ${Math.round(average('count'))} words each, reading grade ${average('grade').toFixed(1)}`)
}
for (const problem of problems) console.error(problem)
if (problems.length) process.exitCode = 1
