import { expect, it } from 'vitest'
import { decode, streak } from '../store/progress'
import { advance, due, encode, restore, type Action } from './desk/replay'
import { blackScholes, cagr, expectancy, recovery, shares } from './intro/math'
import { emptyBook, execute } from './order-book/book'

it('matches the course risk and growth examples', () => {
  expect(expectancy(.4, 2, 1)).toBeCloseTo(.2)
  expect(recovery(.5)).toBe(1)
  expect(shares(100_000, .01, 100, 80)).toBe(50)
  expect(cagr(100, 200, 6) * 100).toBeCloseTo(12.25, 2)
})

it('prices one-year at-the-money options without dividends', () => {
  const { call, put } = blackScholes(100, 100, .05, .2, 1)
  expect(call).toBeCloseTo(10.4506, 4)
  expect(put).toBeCloseTo(5.5735, 4)
})

it('fills across two prices and pays the spread on a round trip', () => {
  const bought = execute(emptyBook, 'buy', 15)
  expect(bought).toMatchObject({ asks: [0, 20, 50], position: 15, cash: -150_200 })
  expect(execute(bought, 'sell', 15)).toMatchObject({
    bids: [0, 20, 50], position: 0, cash: -400,
  })
})

it('requires a weekly review and restores it on replay', () => {
  const steps = Array<Action>(9).fill('step')
  const { book } = restore(encode(steps))
  expect(due(book)).toBe(true)
  expect(() => advance(book, 'step')).toThrow()
  expect(() => advance(book, { review: ' ' })).toThrow()
  const review = 'Respect the stop.'
  const next = advance(book, { review })
  expect(next).toMatchObject({ tick: 10, reviews: [review] })
  expect(restore(encode([...steps, { review }])).book).toEqual(next)
})

it('decodes valid progress and rejects inconsistent backups', () => {
  const progress = {
    version: 1, light: false, green: false, deep: false, last: '',
    done: [], passed: [], missions: [], notes: {}, cards: {},
    days: [10], reviews: [10], discipline: [10],
  }
  expect(decode(JSON.stringify(progress))).toEqual(progress)
  for (const change of [{ version: 2 }, { done: ['unknown'] }, { days: [10, 10] }, { discipline: [9] }]) {
    expect(() => decode(JSON.stringify({ ...progress, ...change }))).toThrow()
  }
})

it('allows one missed day but breaks the streak after two', () => {
  expect(streak([8, 5, 10], 10)).toBe(2)
  expect(streak([8, 10], 13)).toBe(0)
})
