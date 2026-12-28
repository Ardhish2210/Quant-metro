// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Advanced from './Advanced'
import { bets, hedge, kelly, opening, pair, portfolio, quote, search, sliceOrder, validate } from './models'

afterEach(cleanup)

it('gives 20% Kelly at 60% wins, even odds; overbetting reverses growth', () => {
  expect(kelly(.6, 1)).toBeCloseTo(.2, 12)
  const large = bets(.6, 1, .6, 42)
  expect(large.average).toBeGreaterThan(0)
  expect(large.growth).toBeLessThan(0)
  expect(bets(.6, 1, .2, 42).growth).toBeGreaterThan(0)
})

it.each([false, true])('keeps earlier attempts and scores the training winner (lags: %s)', lagged => {
  const small = search(10, 42, lagged)
  const broad = search(1000, 42, lagged)
  expect(broad.train.slice(0, 10)).toEqual(small.train)
  expect(broad.later.slice(0, 10)).toEqual(small.later)
  expect(broad.train[broad.winner - 1]).toBe(Math.max(...broad.train))
  expect(broad.validation.at(-1)).toBe(broad.later[broad.winner - 1])
})

it('keeps the spread calibration fixed through a break', () => {
  const initial = pair(1, 0)
  const broken = pair(1, 5)
  expect(broken.centre).toBe(initial.centre)
  expect(broken.gap[54]).toBe(initial.gap[54])
  expect(broken.gap[55] - initial.gap[55]).toBeCloseTo(5)
})

it('neutralises delta only on the hedge date', () => {
  const [first, next] = hedge([1, 0], .2, 42)
  expect(first.net).toBe(0)
  expect(next.net).not.toBe(0)
  expect(next.trades).toBe(1)
})

it('nudging means changes weights without changing the risk curve', () => {
  const initial = portfolio(8, 8, .9)
  const revised = portfolio(8.2, 8, .9)
  expect(initial.best.weight).toBe(50)
  expect(revised.best.weight).toBeGreaterThan(50)
  expect(revised.mixes.map(m => m.risk)).toEqual(initial.mixes.map(m => m.risk))
})

it('removes leakage only when labels overlap', () => {
  const one = validate(1, 42)
  expect(one.ordinary).toEqual(one.purged)
  const longer = validate(20, 42)
  expect(longer.ordinary.accuracy).toBeGreaterThan(longer.purged.accuracy)
})

it('books a completed spread without retaining inventory', () => {
  const buy = quote(opening, .1, 0, -.2, 0)
  const sale = quote(buy, .1, 0, .2, 0)
  expect(sale.inventory).toBe(0)
  expect(sale.realized).toBeCloseTo(.2)
  expect(sale.cash).toBeCloseTo(sale.realized)
})

it('conserves shares and replicates market VWAP before impact', () => {
  const vw = sliceOrder(1200, 1, true)
  const tw = sliceOrder(1200, 1, false)
  for (const order of [vw, tw]) expect(order.quantities.reduce((a, b) => a + b)).toBe(1200)
  expect(vw.fill - vw.impact).toBeCloseTo(vw.market)
  expect(tw.impact).toBeGreaterThan(vw.impact)
})

const ids = ['hacking', 'overfit', 'pairs', 'hedge', 'frontier', 'kelly', 'leakage', 'maker', 'slice'] as const
it.each(ids)('renders labelled graphics and responds to input: %s', id => {
  const { container } = render(<Advanced id={id} />)
  expect(screen.getAllByRole('img', { name: /range/ }).length).toBeGreaterThan(0)
  const slider = screen.getAllByRole('slider', { name: /./ })[0] as HTMLInputElement
  const before = container.textContent
  fireEvent.change(slider, { target: { value: slider.min } })
  expect(container.textContent).not.toBe(before)
})
