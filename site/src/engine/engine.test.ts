/// <reference types="node" />
// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { expect, it } from 'vitest'
import { backtest, type Bar } from './engine'
import { parseCSV, simulate } from './data'
import reference from './reference.py?raw'
import { run } from './run'
import { rates } from '../../content/rates'

const builds = ['ma', 'high', 'rsi', 'donchian', 'pairs'] as const
const free = { fee: 0, slip: 0 }

it.each(builds)('%s matches local Python day by day including costs and statistics', build => {
  const bars = simulate(build === 'pairs' ? 'linked' : 'mixed', 49)
  const result = backtest(bars, { build, fee: 7, slip: 2 })
  const source = `${reference}
import json, sys
print(json.dumps(backtest(json.load(sys.stdin), '${build}', 7, 2)))`
  const expected = JSON.parse(execFileSync('python3', ['-c', source], {
    input: JSON.stringify(bars), encoding: 'utf8',
  }))
  expect(result.trades.length).toBeGreaterThan(0)
  const round = (x: unknown) => JSON.parse(JSON.stringify(x), (_, v) => typeof v === 'number' ? +v.toFixed(8) : v)
  expect(round(result)).toEqual(round(expected))
})

it.each(builds)('%s never changes past equity or trades for a different future', build => {
  const settings = { build, ...free }
  const past = simulate(build === 'pairs' ? 'linked' : 'mixed', 8, 720)
  const short = backtest(past, settings)
  const long = backtest(past.concat(simulate('tails', 78)), settings)
  expect(long.equity.slice(0, past.length)).toEqual(short.equity)
  expect(long.trades.filter(t => t.exit < past.length)).toEqual(short.trades)
})

it.each(builds)('%s has near-zero average return on independent driftless walks', build => {
  let total = 0
  for (let i = 0; i < 500; i++) {
    const { equity } = backtest(simulate('walk', i * 7919, 504), { build, ...free })
    total += equity[503] / 100 - 1
  }
  expect(Math.abs(total / 500)).toBeLessThan(0.03)
})

it('waits for the next price after a close signal and charges both fills', () => {
  const bars = parseCSV('close\n100\n99\n98\n110\n121', 'rsi')
  const result = backtest(bars, { build: 'rsi', fee: 60, slip: 40 })
  expect(result.equity.slice(0, 3)).toEqual([100, 100, 100])
  expect(result.trades[0]).toMatchObject({ entry: 3, exit: 4 })
  expect(result.equity[4]).toBeCloseTo(110 * .99 / 1.01)
})

it('uses the prior channel and freezes ATR before the gap at entry', () => {
  const bars: Bar[] = Array.from({ length: 20 }, () => [100, 101, 99, 100, 1, 1])
  bars.push([100, 102, 100, 102, 1, 1], [120, 130, 110, 115, 1, 1], [110, 111, 109, 110, 1, 1])
  expect(backtest(bars, { build: 'donchian', ...free }).trades[0]).toMatchObject({ entry: 21, exit: 22 })
})

it('rejects missing fields, bad prices, and unsorted CSV', () => {
  expect(() => parseCSV('close\n1', 'pairs')).toThrow()
  expect(() => parseCSV('close\n1', 'donchian')).toThrow()
  expect(() => parseCSV('close\n-1', 'ma')).toThrow()
  expect(() => parseCSV('date,close\n2022-01-01,1\n2021-01-01,2', 'high')).toThrow()
})

it.each(builds)('restricts ECB to close-only strategies: %s', async build => {
  const task = run({ build, source: 'ecb', file: null, seed: 1, ...free })
  if (build === 'pairs' || build === 'donchian') {
    await expect(task).rejects.toThrow('more than one daily price')
    return
  }
  const result = await task
  expect(result.hold).toEqual(rates.map(p => 100 * p / rates[0]))
  const output = execFileSync('python3', ['-'], { input: result.code, encoding: 'utf8' })
  expect(output).toContain(`test net ${(result.test.net * 100).toFixed(2)}%`)
})

it('enters opposite equal-dollar legs on the next open and unwinds after crossing zero', () => {
  const rows: Bar[] = Array.from({ length: 59 }, () => [100, 100, 100, 100, 50, 50])
  rows.push([100, 130, 100, 130, 50, 50], [120, 120, 100, 100, 50, 50], [108, 108, 108, 108, 55, 55])
  const result = backtest(rows, { build: 'pairs', ...free })
  expect(result.equity[59]).toBe(100)
  expect(result.trades[0]).toMatchObject({ entry: 60, exit: 61, side: -1 })
  expect(result.equity[61]).toBeCloseTo(110)
})

it('uses only completed windows before the first open fill', () => {
  const rows: Bar[] = Array.from({ length: 253 }, (_, i) => [100 + i, 101 + i, 100 + i, 101 + i, 1, 1])
  for (const [build, first] of [['ma', 50], ['high', 252]] as const) {
    const result = backtest(rows, { build, ...free })
    expect(result.equity.slice(0, first)).toEqual(Array(first).fill(100))
    expect(result.equity[first]).toBeCloseTo(100 * (101 + first) / (100 + first))
  }
})
