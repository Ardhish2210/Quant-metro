import { labGoals, lessonPath, missionPath, phasePath } from '../../content/course.ts'
import { lessons, phases } from '../../content/lessons.ts'
import { labNames, type LabId, type Lesson } from '../../content/model.ts'
import { books, formulas, glossary, resources } from '../../content/reference.ts'
import { strategies } from '../../content/strategies.ts'
import { normalize, topic } from './language.ts'

export type Source = { title: string; path: string }
type Kind = 'lesson' | 'strategy' | 'phase' | 'lab' | 'glossary' | 'formula' | 'book' | 'resource'
type Entry = {
  source: Source
  kind: Kind
  text: string
  lesson?: Lesson
  term?: string
}

export const lessonSource = (l: Lesson): Source => ({ title: l.title, path: lessonPath(l) })
export const phaseSource = (i: number): Source => ({ title: phases[i].title, path: phasePath(i) })
export const labSource = (id: LabId): Source => ({ title: labNames[id], path: `/labs/${id}` })
export const byId = new Map(lessons.map(l => [l.id, l]))

function buildIndex() {
  const exact = new Map<string, { entry: Entry; priority: number }[]>()
  const headings: { key: string; entry: Entry }[] = []
  const bodies: Entry[] = []
  function add(entry: Entry, priority: number, ...names: string[]) {
    for (const name of names) {
      const key = topic(normalize(name))
      if (!key) continue
      const list = exact.get(key) ?? []
      list.push({ entry, priority })
      exact.set(key, list)
      headings.push({ key: ` ${key} `, entry })
    }
  }
  function body(entry: Entry, parts: (string | undefined)[]) {
    for (const text of parts) {
      if (text) bodies.push({ ...entry, text })
    }
  }
  phases.forEach((phase, i) => {
    const title = phase.title
    add({ source: phaseSource(i), kind: 'phase', text: phase.summary },
      7, title, `phase ${i}`)
    add({ source: { title, path: missionPath(i) }, kind: 'phase', text: phase.mission.task },
      7, `phase ${i} mission`, `mission ${i}`)
  })
  for (const lesson of lessons) {
    const entry: Entry = {
      kind: 'lesson', source: lessonSource(lesson), lesson,
      text: lesson.recap?.slice(0, 3).join(' ') || lesson.explain[0],
    }
    add(entry, 8, lesson.title, lesson.id)
    for (const [term, text] of lesson.words ?? []) {
      add({ ...entry, term, text }, 4, term, ...term.match(/\b[A-Z]{2,}\b/g) ?? [])
    }
    body(entry, [...lesson.recap ?? [], ...lesson.explain, ...lesson.steps?.map(s => s[1]) ?? [],
      lesson.hook, lesson.story, lesson.formulaWords, lesson.example, lesson.deeper,
      ...lesson.walkthrough ?? [], lesson.trap, lesson.realLife])
  }
  for (const s of strategies) {
    const entry: Entry = { kind: 'strategy', source: { title: s.title, path: `/strategies/${s.id}` }, text: s.idea }
    add(entry, 5, s.title)
    add(entry, 2, s.id)
    body(entry, [s.story, ...s.why, s.failure, s.costs])
  }
  for (const id of Object.keys(labNames) as LabId[]) {
    const source = labSource(id)
    const entry: Entry = { source, text: labGoals[id], kind: 'lab' }
    add(entry, 6, source.title, `${source.title} lab`)
    add(entry, 1, id)
  }
  function reference(kind: Kind, section: string, title: string, text: string) {
    const source = { title, path: `/reference/${section}?q=${encodeURIComponent(title)}` }
    const entry = { kind, source, text }
    add(entry, kind === 'glossary' ? 7 : 3, title)
    if (kind === 'book') add(entry, 3, title.split(' — ')[0])
  }
  for (const [name, text] of glossary) reference('glossary', 'glossary', name, text)
  for (const [name, , text] of formulas) reference('formula', 'formulas', name, text)
  for (const [name, , text] of books) reference('book', 'books', name, text)
  for (const [name, , text] of resources) reference('resource', 'resources', name, text)
  for (const list of exact.values()) list.sort((a, b) => b.priority - a.priority)
  return { exact, headings, bodies }
}

let index: ReturnType<typeof buildIndex> | undefined
type Passage = { key: string; entry: Entry }
let byWord: Map<string, Passage[]> | undefined

// Only free-text searches need the long passages. Index each passage once per word.
function indexBodies(bodies: Entry[]) {
  const words = new Map<string, Passage[]>()
  for (const entry of bodies) {
    const key = topic(normalize(entry.text))
    const passage = { key: ` ${key} `, entry }
    for (const word of new Set(key.split(' '))) {
      const list = words.get(word) ?? []
      list.push(passage)
      words.set(word, list)
    }
  }
  return words
}

// Never silently drop an unmatched topic word. Body evidence must be a
// consecutive phrase in a single passage, not scattered across a lesson.
export function lookup(key: string, kind?: Kind, exactOnly = false): Entry | undefined {
  if (!key || /^\d+$/.test(key)) return
  const { exact, headings, bodies } = index ??= buildIndex()
  const list = exact.get(key)
  const matches = kind ? list?.filter(m => m.entry.kind === kind) : list
  if (matches?.length) {
    const best = matches[0]
    if (!kind && best.priority <= 2) return
    if (matches.some(m => m.priority === best.priority && m.entry.source.path !== best.entry.source.path)) return
    return best.entry
  }
  if (exactOnly) return
  const phrase = ` ${key} `
  const multi = key.includes(' ')
  if (!multi && key.length < 4) return
  function unique(passages: Passage[]) {
    let best: Entry | undefined
    for (const p of passages) {
      if (kind && p.entry.kind !== kind) continue
      if (!p.key.includes(phrase)) continue
      if (best && best.source.path !== p.entry.source.path) return null
      best ??= p.entry
    }
    return best
  }
  const heading = unique(headings)
  if (heading !== undefined) return heading ?? undefined
  if (!multi || /^(this|that|it|its|these|there|not) /.test(key)) return
  if (kind && kind !== 'lesson' && kind !== 'strategy') return
  const candidates = (byWord ??= indexBodies(bodies)).get(key.split(' ', 1)[0])
  return candidates ? unique(candidates) ?? undefined : undefined
}

export function concise(text: string) {
  if (text.length <= 380) return text
  const stop = text.slice(0, 380).lastIndexOf('. ')
  return stop > 60 ? text.slice(0, stop + 1) : text.slice(0, 370).replace(/\s+\S*$/, '…')
}
