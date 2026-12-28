import { expect, it } from 'vitest'
import { candles, studies } from './indicators'
import { openMarket, refresh } from './feed'

it.each([2, 4, 8])('keeps %i-tick buckets aligned across feed trims', size => {
  const market = openMarket('FLUXA', 'Gap shock')
  const initial = candles(market.prices, 0, size)
  const closed = initial.at(-1)!
  expect(closed.start).toBe(1 - size)
  for (let t = 1; t <= 17; t++) {
    refresh(market, 'Gap shock', t)
    const bars = candles(market.prices, t, size)
    expect(bars).toContainEqual(closed)
    expect((bars[0].start - 1) % size === 0).toBe(true)
    expect(bars.at(-1)).toMatchObject({ count: t % size || size, complete: t % size === 0 })
    expect(studies(bars, 5).at(-1) !== undefined).toBe(t % size === 0)
  }
})

it('uses complete OHLC windows, population bands and gap-aware true ranges', () => {
  const bars = candles([10, 10, 15, 13, 9, 12, 999], 7, 2)
  expect(bars[1]).toMatchObject({ open: 15, high: 15, low: 13, close: 13 })
  expect(studies(bars, 2)).toEqual([
    undefined,
    { sma: 11.5, lower: 8.5, upper: 14.5, momentum: undefined },
    { sma: 12.5, lower: 11.5, upper: 13.5, momentum: { rsi: 75, atr: 4.5 } },
    undefined,
  ])
})

it.each([[0, 50], [1, 100], [-1, 0]])('handles constant changes of %i', (delta, rsi) => {
  const bars = candles([10, 10 + delta, 10 + 2 * delta], 3, 1)
  expect(studies(bars, 2).at(-1)?.momentum).toEqual({ rsi, atr: Math.abs(delta) })
})
