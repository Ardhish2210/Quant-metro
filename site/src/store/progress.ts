import { create } from 'zustand'
import { lessons, phases } from '../../content/course'
import { terms as glossary } from '../../content/outline'

const storageKey = 'quant-metro.progress'
const ids = new Set(lessons.map(l => l.id))
const terms = new Set(glossary)
const noteIds = new Set([...ids, ...phases.map((_, i) => `mission-${i}`)])
export const today = (now = new Date()) =>
  Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000

export interface Progress {
  version: 1
  light: boolean
  green: boolean
  deep: boolean
  still?: boolean
  last: string
  done: string[]
  passed: string[]
  missions: number[]
  notes: Record<string, string>
  cards: Record<string, number>
  days: number[]
  reviews: number[]
  discipline: number[]
}

const fresh: Progress = {
  version: 1, light: false, green: false, deep: false, last: '',
  done: [], passed: [], missions: [], notes: {}, cards: {}, days: [], reviews: [], discipline: [],
}
const unique = <T,>(values: T[], value: T) => values.includes(value) ? values : [...values, value]

function validList<T>(list: T[], valid: (value: T) => boolean) {
  return Array.isArray(list) && list.every(valid) && new Set(list).size === list.length
}
const record = (data: unknown) => !!data && typeof data === 'object' && !Array.isArray(data)
const validDay = (day: number) => Number.isSafeInteger(day) && day > 0 && day <= today() + 1

export function decode(raw: string): Progress {
  const p: Progress = JSON.parse(raw)
  if (!p || p.version !== 1 || ![p.light, p.green, p.deep, p.still ?? false].every(x => typeof x === 'boolean')
    || (p.last !== '' && !ids.has(p.last))
    || !validList(p.done, id => ids.has(id)) || !validList(p.passed, id => ids.has(id))
    || !validList(p.missions, i => Number.isInteger(i) && !!phases[i])
    || !record(p.notes) || !Object.entries(p.notes).every(([key, value]) =>
      noteIds.has(key) && typeof value === 'string' && value.length <= 12000)
    || !record(p.cards) || !Object.entries(p.cards).every(([term, due]) => terms.has(term) && Number.isSafeInteger(due))
    || !validList(p.days, validDay) || !validList(p.reviews, validDay)
    || !validList(p.discipline, day => p.reviews.includes(day))) {
    throw new Error('Not a valid Quant Metro v1 backup.')
  }
  return p
}

function initial() {
  try {
    const raw = localStorage.getItem(storageKey)
    return { data: raw === null ? fresh : decode(raw), warning: '' }
  } catch {
    return { data: fresh, warning: 'Could not read your local progress. Working in memory. Export a backup before leaving.' }
  }
}
export const useProgress = create(initial)

export function save(change: Partial<Progress>, activity = false, replace = false) {
  const state = useProgress.getState()
  const data = { ...state.data, ...change }
  if (activity) data.days = unique(data.days, today())
  let warning = state.warning
  if (!warning || replace) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data))
      warning = ''
    } catch {
      warning = 'Local storage is unavailable. Export your progress before closing this tab.'
    }
  }
  useProgress.setState({ data, warning })
}

export function mark(field: 'passed' | 'done', id: string) {
  save({ [field]: unique(useProgress.getState().data[field], id) }, true)
}
export function markMission(phase: number) {
  save({ missions: unique(useProgress.getState().data.missions, phase) }, true)
}
export function review(followed: boolean) {
  const { reviews, discipline } = useProgress.getState().data
  save({ reviews: unique(reviews, today()), discipline: followed ? unique(discipline, today()) : discipline }, true)
}
export const score = (p: Progress) => 10 * p.done.length + 5 * p.passed.length +
  20 * p.missions.length + 5 * (p.reviews.length + p.discipline.length)

export function streak(days: number[], now = today()) {
  let count = 0
  let previous = now
  for (const day of [...days].sort((a, b) => b - a)) {
    if (previous - day > 2) break
    count++
    previous = day
  }
  return count
}
export function current(p: Progress) {
  return lessons.find(l => l.id === p.last && !p.done.includes(l.id)) ??
    lessons.find(l => !p.done.includes(l.id)) ?? lessons.at(-1)!
}
