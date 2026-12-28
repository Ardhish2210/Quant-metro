import { csvParseRows } from 'd3-dsv'
import type { BuildId } from '../../content/model'
import type { Bar } from './engine'

export const regimes = {
  mixed: 'Changing regimes', walk: 'Random walk', trend: 'Uptrend',
  revert: 'Mean reversion', tails: 'Fat tails', linked: 'Linked pair',
}
export type Regime = keyof typeof regimes

export function simulate(regime: Regime, seed: number, length = 1260): Bar[] {
  function uniform() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return (seed + 0.5) / 4294967296
  }
  const normal = () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform())
  let price = 100, gap = 0, second = 100
  return Array.from({ length }, (_, i) => {
    const mode = regime === 'mixed' ? ['trend', 'revert', 'bear', 'tails', 'walk'][Math.floor(i / 252) % 5] : regime
    const drift = mode === 'trend' ? 0.0012 : mode === 'bear' ? -0.001 :
      mode === 'revert' ? 0.08 * Math.log(100 / price) : 0
    const vol = mode === 'tails' && uniform() < 0.04 ? 0.06 : 0.012
    // Independent overnight and intraday shocks, each with unit expected multiplier.
    const move = (s: number) => Math.exp(s * normal() - s * s / 2)
    const open = price * move(0.005)
    const bo = second * move(0.005)
    price = open * move(vol) * Math.exp(drift)
    gap = 0.88 * gap + 0.012 * normal()
    second = regime === 'linked' ? price * Math.exp(gap) : bo * move(vol)
    const high = Math.max(open, price) * (1 + uniform() * vol)
    const low = Math.min(open, price) * (1 - uniform() * vol)
    return [open, high, low, price, bo, second]
  })
}

export function parseCSV(text: string, build: BuildId): Bar[] {
  const rows = csvParseRows(text.trim()).filter(r => r.some(v => v.trim()))
  const names = rows.shift()?.map(x => x.trim().toLowerCase()) ?? []
  const has = (name: string) => names.includes(name)
  const pair = build === 'pairs'
  if (!has('close') || (pair && !has('close2')) ||
    (build === 'donchian' && !['open', 'high', 'low'].every(has)) ||
    (pair && has('open') !== has('open2')) || new Set(names).size !== names.length) {
    throw new Error('Check the CSV column names against the format above.')
  }
  if (rows.length > 10000) throw new Error('Use at most 10,000 daily rows.')
  let previous = ''
  return rows.map((row, i) => {
    const error = new Error(`Check CSV row ${i + 2}: use positive prices, valid ranges and ascending dates.`)
    if (row.length !== names.length) throw error
    if (has('date')) {
      const date = row[names.indexOf('date')].trim()
      if (!/^\d{4}-\d\d-\d\d$/.test(date) || date <= previous ||
        !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) throw error
      previous = date
    }
    function get(name: string, fallback: number) {
      if (!has(name)) return fallback
      const raw = row[names.indexOf(name)].trim()
      const n = Number(raw)
      if (!/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(n) || n <= 0) throw error
      return n
    }
    const c = get('close', 0), o = get('open', c)
    const h = get('high', Math.max(o, c)), l = get('low', Math.min(o, c))
    if (h < Math.max(o, c) || l > Math.min(o, c)) throw error
    const b = pair ? get('close2', 1) : 1
    return [o, h, l, c, pair ? get('open2', b) : 1, b]
  })
}
