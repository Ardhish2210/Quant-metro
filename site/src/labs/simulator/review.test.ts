import { expect, it } from 'vitest'
import { capital, reduce, start, type Ticket } from './engine'
import { exportReview, review } from './review'

const ticket: Ticket = {
  symbol: 'FLUXA', side: 'Buy', kind: 'Market', qty: 5, price: 0,
  riskBps: 100, distance: 50, note: 'private plan',
}

function partial() {
  const a = start()
  a.markets[0].asks = [{ price: 10000, qty: 5 }]
  a.markets[0].bids = [{ price: 10100, qty: 1 }, { price: 10050, qty: 2 }]
  a.markets[0].mark = 10200
  const bought = reduce(a, { type: 'submit', ticket })
  return reduce(bought, { type: 'submit', ticket: { ...ticket, side: 'Sell', kind: 'Limit', price: 10000 } })
}

it('does not infer hit rate or mean without exits', () => {
  expect(review(start())).toMatchObject({
    exits: [], profitable: null, mean: null, sessionCost: 0, net: 0, value: capital,
  })
})

it('counts a cancelled partial once, only after closure, and reconciles open shares', () => {
  const a = partial()
  expect(review(a)).toMatchObject({ exits: [], excluded: 1 })
  const r = review(reduce(a, { type: 'cancel', id: 2 }))
  expect(r.exits).toMatchObject([{ id: 2, fills: 2, qty: 3, pnl: 138 }])
  expect(r).toMatchObject({
    mean: 138, profitable: 100, fees: 82, sessionSlip: 100, sessionCost: 182,
    marked: 20400, basis: 20020, unrealized: 380, net: 518, value: capital + 518,
  })
})

it('includes a flat order in both denominators', () => {
  const a = reduce(partial(), { type: 'cancel', id: 2 })
  a.markets[0].bids = [{ price: 10021, qty: 1 }]
  const sold = reduce(a, { type: 'submit', ticket: { ...ticket, side: 'Sell', qty: 1 } })
  expect(review(sold)).toMatchObject({ wins: 1, flat: 1, mean: 69, profitable: 50 })
})

it('rejects missing orders and incomplete groups without losing account totals', () => {
  const a = reduce(partial(), { type: 'cancel', id: 2 })
  expect(review({ ...a, orders: [] })).toMatchObject({ exits: [], sessionSlip: 100 })
  a.fills.splice(1, 1)
  expect(review(a)).toMatchObject({ exits: [], sessionSlip: null, sessionCost: null, net: 518 })
})

it('exports literal journal text and paise without unrelated order notes', () => {
  const text = '"\n=1+2 <script>'
  const json = exportReview(reduce(partial(), { type: 'journal', symbol: 'FLUXA', text }))
  expect(json).not.toContain(ticket.note)
  const data = JSON.parse(json)
  expect(data.journal[0].text).toBe(text)
  expect(data.transactions[0]).toMatchObject({ orderId: 2, pricePerShare: 10050, slippage: 100 })
})
