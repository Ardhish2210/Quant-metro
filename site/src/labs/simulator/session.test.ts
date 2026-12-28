import { afterEach, expect, it } from 'vitest'
import { answerQuestion } from '../../buff/knowledge'
import { snapshot } from './snapshot'
import { createSession } from './session'
import { reduce, start, type Account, type Ticket } from './engine'

const key = 'quant-metro:simulator:v1'
const entry: Ticket = {
  symbol: 'FLUXA', side: 'Buy', kind: 'Market', qty: 10, price: 0, riskBps: 100,
  distance: 500, note: 'Do not show this text',
}
const ask = (account: Account, question: string) => answerQuestion(question, 'auto', {
  path: '/labs/simulator', practice: snapshot(account),
})

afterEach(() => sessionStorage.removeItem(key))

it('restores ordered changes and leaves an unreadable session alone until reset', () => {
  const { dispatch } = createSession().getState()
  dispatch({ type: 'submit', ticket: entry })
  dispatch({ type: 'tick' })
  const restored = createSession().getState()
  expect(restored.account.tick).toBe(1)
  expect(restored.account.markets[0].shares).toBe(10)
  const bad = JSON.stringify({ ...restored.account, cash: 1 })
  sessionStorage.setItem(key, bad)
  const fallback = createSession()
  expect(fallback.getState().warning).toMatch(/Could not read/)
  fallback.getState().dispatch({ type: 'tick' })
  expect(sessionStorage.getItem(key)).toBe(bad)
  fallback.getState().dispatch({ type: 'reset', scenario: 'Volatile' })
  expect(createSession().getState().account).toEqual(start('Volatile'))
})

it('keeps simulator notes out of Buff and distinguishes a resting order from a fill', () => {
  const held = reduce(start(), { type: 'submit', ticket: entry })
  const a = reduce(held, { type: 'submit', ticket: { ...entry, kind: 'Limit', price: 20000 } })
  a.journal.push({ tick: 0, symbol: entry.symbol, text: 'SECRET NOTE', equity: 0 })
  expect(JSON.stringify(snapshot(a))).not.toMatch(/SECRET NOTE|Do not show this text/)
  expect(ask(a, 'Why did my order not fill?').text).toContain('#2')
  expect(ask(a, 'Why did my order not fill?').text).toContain('₹200.00 or less')
  expect(ask(a, 'What was my last fill?').text).toContain('for #1')
  expect(ask(a, 'अगला अभ्यास क्या है?').text).toContain('10 शेयर अभी बाकी')
  expect(ask(a, 'Which stock should I buy?').sources).toHaveLength(0)
  expect(ask(a, 'why is my order a pizza').sources).toHaveLength(0)
})

it('does not report a misleading average when older fills are unavailable', () => {
  const a = reduce(start(), { type: 'submit', ticket: entry })
  a.fills.pop()
  expect(ask(a, 'review my last order').text).toContain('can’t verify the average')
})
