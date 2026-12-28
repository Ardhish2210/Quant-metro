import { expect, it } from 'vitest'
import { capital, equity, fillSummary, freeShares, money, plan, reduce, start, validate, type Account, type Ticket } from './engine'
import { openMarket, refresh, scenarios } from './feed'

const buy: Ticket = {
  symbol: 'FLUXA', side: 'Buy', kind: 'Market', qty: 1, price: 0,
  riskBps: 100, distance: 100, note: '',
}
const submit = (a: Account, changes: Partial<Ticket>) =>
  reduce(a, { type: 'submit', ticket: { ...buy, ...changes } })

function thinBook() {
  const a = start()
  a.markets[0].mark = 1000
  a.markets[0].asks = [{ price: 1001, qty: 1 }, { price: 1007, qty: 2 }]
  return a
}

it('sweeps available depth, charging rounded fees per fill and slippage from the first ask', () => {
  const a = thinBook()
  const filled = submit(a, { qty: 4 })
  expect(filled.orders[0]).toMatchObject({ status: 'Cancelled · depth', left: 1 })
  expect(filled.fills).toMatchObject([
    { qty: 2, price: 1007, fee: 3, slip: 12 },
    { qty: 1, price: 1001, fee: 2, slip: 0 },
  ])
  expect(filled.markets[0]).toMatchObject({ asks: [], shares: 3, basis: 3020 })
  expect(filled.cash).toBe(capital - 3020)
  expect(equity(filled)).toBe(capital - 20)
  expect(a).toEqual(thinBook())
})

it('allocates rounded basis on partial sales and reconciles net P&L when flat', () => {
  const held = submit(thinBook(), { qty: 3 })
  held.markets[0].bids = [{ price: 1100, qty: 3 }]
  const partial = submit(held, { side: 'Sell' })
  expect(partial.markets[0]).toMatchObject({ shares: 2, basis: 2013 })
  expect(partial.realized).toBe(91)
  const flat = submit(partial, { side: 'Sell', qty: 2 })
  expect(flat.markets[0]).toMatchObject({ shares: 0, basis: 0 })
  expect(flat).toMatchObject({ realized: 275, fees: 10, cash: capital + 275 })
})

it('keeps a partial limit open without crossing the next price', () => {
  const a = submit(thinBook(), { kind: 'Limit', price: 1001, qty: 3 })
  expect(a.orders[0]).toMatchObject({ status: 'Open', left: 2 })
  expect(a.markets[0].asks).toEqual([{ price: 1007, qty: 2 }])
})

it('checks fees at entry and caps fills when deeper prices exhaust cash', () => {
  const a = thinBook()
  a.cash = 2002
  const order = { qty: 2, distance: 1 }
  expect(submit(a, order).error).toMatch(/cash/)
  a.cash = 2005
  const partial = submit(a, order)
  expect(partial.orders[0]).toMatchObject({ status: 'Cancelled · cash', left: 1 })
  expect(partial.cash).toBe(1002)
})

it('reserves shares for pending exits and releases them on cancellation', () => {
  const held = submit(thinBook(), { qty: 3 })
  held.markets[0].bids = [{ price: 999, qty: 1 }]
  const pending = submit(held, { side: 'Sell', kind: 'Limit', price: 999, qty: 3 })
  expect(freeShares(pending, pending.markets[0])).toBe(0)
  expect(submit(pending, { side: 'Sell' }).error).toMatch(/no shorting/)
  const cancelled = reduce(pending, { type: 'cancel', id: pending.orders[0].id })
  expect(freeShares(cancelled, cancelled.markets[0])).toBe(2)
})

it('executes a sell stop at the post-gap bid, not the trigger price', () => {
  let a = submit(start('Gap shock'), {})
  while (a.tick < 11) a = reduce(a, { type: 'tick' })
  const price = a.markets[0].mark - 500
  const pending = submit(a, { side: 'Sell', kind: 'Stop', price })
  expect(pending.orders[0].status).toBe('Open')
  const quote = structuredClone(pending.markets[0])
  refresh(quote, 'Gap shock', 12)
  expect(quote.mark).toBeLessThan(price)
  const after = reduce(pending, { type: 'tick' })
  expect(after.fills[0]).toMatchObject({ tick: 12, side: 'Sell', price: quote.bids[0].price })
})

it('rejects invalid tickets and enforces the whole-share risk budget', () => {
  const a = start()
  const ticket = { ...buy, qty: 100, distance: 1000 }
  expect(plan(a, ticket)).toEqual({ size: 100, budget: 100000, exposure: 100000 })
  expect(validate(a, ticket)).toBe('')
  expect(validate(a, { ...ticket, qty: 101 })).toMatch(/budget/)
  expect(submit(a, { qty: 1.5 }).error).toMatch(/whole shares/)
  expect(submit(a, { kind: 'Limit', price: 123.4 }).error).toMatch(/price/)
  expect(submit(a, { kind: 'Stop', price: a.markets[0].mark }).error).toMatch(/above/)
  expect(submit(a, { riskBps: 501 }).error).toMatch(/risk/)
})

function advance(a: Account, tick: number) {
  while (a.tick < tick) a = reduce(a, { type: 'tick' })
  return a
}

const bracket: Partial<Ticket> = { side: 'Sell', kind: 'Bracket', price: 24000, limit: 24804 }

it('latches a gapped sell stop-limit and fills on recovery even above the trigger', () => {
  const held = submit(start('Gap shock'), { qty: 9 })
  const open = submit(held, { side: 'Sell', kind: 'Stop-limit', qty: 9, price: 22830, limit: 22820 })
  expect(advance(open, 11).orders[0]).toMatchObject({ triggered: false, left: 9 })
  const gap = advance(open, 12)
  expect(gap.orders[0]).toMatchObject({ triggered: true, status: 'Open', left: 9 })
  expect(freeShares(gap, gap.markets[0])).toBe(0)
  expect(gap.cash).toBe(held.cash)
  const recovered = advance(gap, 13)
  expect(recovered.markets[0].mark).toBeGreaterThan(22830)
  expect(recovered.orders[0]).toMatchObject({ status: 'Filled', left: 0 })
  expect(recovered.fills.slice(0, 2)).toMatchObject([{ qty: 1, price: 22842 }, { qty: 8, price: 22847 }])
  const cancelled = advance(reduce(gap, { type: 'cancel', id: 2 }), 13)
  expect(cancelled.fills).toEqual(held.fills)
  expect(freeShares(cancelled, cancelled.markets[0])).toBe(9)
})

it('checks buy limit cost with fees, rests after partial execution and respects competing cash use', () => {
  const a = start('Gap shock')
  const ticket: Partial<Ticket> = { kind: 'Stop-limit', price: 24768, limit: 24771, qty: 36, distance: 1 }
  a.cash = 24771 * 36 + 891
  expect(submit(a, ticket).error).toMatch(/cash/)
  a.cash++
  const open = submit(a, ticket)
  expect(open.orders[0]).toMatchObject({ triggered: false, left: 36 })
  const partial = advance(open, 1)
  expect(partial.orders[0]).toMatchObject({ triggered: true, status: 'Open', left: 1 })
  expect(partial.fills[0]).toMatchObject({ price: 24771, qty: 35, fee: 867 })
  expect(advance(partial, 3).orders[0].status).toBe('Filled')
  const competed = advance(submit(open, { qty: 2, distance: 1 }), 1)
  expect(competed.orders[1]).toMatchObject({ status: 'Cancelled · cash', left: 2 })
  expect(competed.cash).toBeGreaterThanOrEqual(0)
})

it('reserves once, takes a partial target and stops only the balance at the gap bid', () => {
  const held = submit(start('Gap shock'), { qty: 12 })
  const open = submit(held, { ...bracket, qty: 10 })
  expect(open.orders).toHaveLength(2)
  expect(freeShares(open, open.markets[0])).toBe(2)
  const partial = advance(open, 2)
  expect(partial.orders[0]).toMatchObject({ status: 'Open', left: 5, triggered: false })
  expect(partial.fills[0]).toMatchObject({ id: 2, qty: 5, price: 24804, fee: 125 })
  expect(submit(partial, { side: 'Sell', qty: 3 }).error).toMatch(/no shorting/)
  const stopped = advance(partial, 12)
  expect(stopped.orders[0]).toMatchObject({ status: 'Filled', triggered: true, left: 0 })
  expect(stopped.fills[0]).toMatchObject({ id: 2, qty: 5, price: 22791, fee: 114 })
  expect(stopped.markets[0].shares).toBe(2)
  expect(stopped.cash).toBe(held.cash + 5 * (24804 + 22791) - 239)
  expect(fillSummary(stopped, stopped.orders[0])).toEqual({ average: 23797.5, fees: 239 })
  stopped.fills.splice(1)
  expect(fillSummary(stopped, stopped.orders[0])).toBeUndefined()
  const cancelled = advance(reduce(partial, { type: 'cancel', id: 2 }), 12)
  expect(cancelled.fills).toEqual(partial.fills)
  expect(freeShares(cancelled, cancelled.markets[0])).toBe(7)
})

it('disables the stop after a full target, and the target after a depth-limited stop', () => {
  const held = submit(start('Gap shock'), { qty: 100 })
  const target = advance(submit(held, { ...bracket, qty: 5 }), 12)
  expect(target.orders[0]).toMatchObject({ status: 'Filled', triggered: false })
  expect(target.markets[0].shares).toBe(95)
  const stopped = advance(submit(held, { ...bracket, qty: 100 }), 12)
  expect(stopped.orders[0]).toMatchObject({ status: 'Cancelled · depth', triggered: true, left: 41 })
  expect(stopped.markets[0].bids).toEqual([])
  expect(freeShares(stopped, stopped.markets[0])).toBe(41)
  stopped.markets[0].mark = 26000
  const rebound = advance(stopped, 13)
  expect(rebound.markets[0].bids[0].price).toBeGreaterThan(24804)
  expect(rebound.fills).toEqual(stopped.fills)
})

it('rejects invalid exits and stop-limit prices without consuming shares or cash', () => {
  const a = submit(start('Gap shock'), {})
  const entry: Partial<Ticket> = { kind: 'Stop-limit', price: 24800, limit: 24800 }
  for (const ticket of [
    { ...bracket, side: 'Buy' as const }, { ...bracket, price: 24714 }, { ...bracket, limit: 24714 },
    { ...bracket, qty: 2 }, { ...entry, price: 24714 }, { ...entry, limit: 24799 },
    { ...bracket, kind: 'Stop-limit' as const },
    ...[undefined, NaN, Infinity, 0, -1, 24800.1, 10000001].flatMap(limit => [
      { ...entry, limit }, { ...bracket, limit },
    ]),
  ]) {
    const rejected = submit(a, ticket)
    expect(rejected.error).not.toBe('')
    expect(rejected).toEqual({ ...a, error: rejected.error })
  }
})

it('formats paise with Indian grouping and a leading minus', () => {
  expect(money(capital)).toBe('₹1,00,000.00')
  expect(money(-123456789)).toBe('−₹12,34,567.89')
})

it.each(scenarios)('replays %s quotes independently of trading activity', scenario => {
  const replay = openMarket('FLUXA', scenario)
  let a = start(scenario)
  for (let tick = 1; tick <= 12; tick++) {
    a = reduce(submit(a, {}), { type: 'tick' })
    refresh(replay, scenario, tick)
    const { mark, prices, bids, asks } = replay
    expect(a.markets[0]).toMatchObject({ mark, prices, bids, asks })
  }
  expect(a.markets[0].shares).toBe(12)
  expect(reduce(a, { type: 'reset', scenario })).toEqual(start(scenario))
})
