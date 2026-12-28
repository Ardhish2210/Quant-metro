import { amount } from '../../motion/amount'
import { openMarket, refresh, symbols, type Market, type Scenario, type SymbolId } from './feed'

export const capital = 10_000_000
export const money = (value: number) => amount(value / 100, '₹', 2)
export const fee = (gross: number) => Math.ceil(gross / 1000)
export type Ticket = {
  symbol: SymbolId
  side: 'Buy' | 'Sell'
  kind: 'Market' | 'Limit' | 'Stop' | 'Stop-limit' | 'Bracket'
  qty: number
  price: number
  limit?: number
  riskBps: number
  distance: number
  note: string
}
export type Order = Ticket & { id: number; left: number; tick: number; status: string; triggered?: boolean }
type Fill = Pick<Order, 'id' | 'symbol' | 'side' | 'qty' | 'price' | 'tick'> & {
  fee: number; slip: number; pnl: number; cash: number
}
export type Account = {
  scenario: Scenario
  tick: number
  markets: Market[]
  cash: number
  peak: number
  realized: number
  fees: number
  serial: number
  orders: Order[]
  fills: Fill[]
  journal: { tick: number; symbol: SymbolId; text: string; equity: number }[]
  error: string
}

export function start(scenario: Scenario = 'Range'): Account {
  return {
    scenario, tick: 0, markets: symbols.map(s => openMarket(s, scenario)),
    cash: capital, peak: capital, realized: 0, fees: 0, serial: 0,
    orders: [], fills: [], journal: [], error: '',
  }
}

export function equity(a: Account) {
  return a.markets.reduce((total, m) => total + m.mark * m.shares, a.cash)
}

export function freeShares(a: Account, m: Market) {
  return a.orders.reduce((n, o) => o.symbol === m.symbol && o.side === 'Sell' && o.status === 'Open'
    ? n - o.left : n, m.shares)
}

export function plan(a: Account, t: Ticket) {
  const budget = Math.floor(equity(a) * t.riskBps / 10000)
  return { budget, size: t.distance > 0 ? Math.floor(budget / t.distance) : 0, exposure: t.qty * t.distance }
}

function validPrice(price?: number): price is number {
  return price !== undefined && Number.isInteger(price) && price >= 1 && price <= 10000000
}

export function validate(a: Account, t: Ticket) {
  const m = a.markets.find(x => x.symbol === t.symbol)
  const buy = t.side === 'Buy'
  if (!m || (!buy && t.side !== 'Sell') || !['Market', 'Limit', 'Stop', 'Stop-limit', 'Bracket'].includes(t.kind))
    return 'Choose a valid symbol, side and order type.'
  if (!Number.isInteger(t.qty) || t.qty < 1 || t.qty > 10000) return 'Enter 1–10,000 whole shares.'
  if (t.kind === 'Bracket' && buy) return 'Bracket exits are sell-only.'
  if (t.kind !== 'Market' && !validPrice(t.price))
    return 'Use a positive price up to ₹1,00,000 with at most two decimals.'
  if (t.kind !== 'Market' && t.kind !== 'Limit' && (buy ? t.price <= m.mark : t.price >= m.mark))
    return `Set a ${t.side.toLowerCase()} stop ${buy ? 'above' : 'below'} the mark.`
  if (t.kind === 'Stop-limit' || t.kind === 'Bracket') {
    if (!validPrice(t.limit))
      return `Enter a positive ${t.kind === 'Bracket' ? 'target' : 'limit'} price up to ₹1,00,000 with at most two decimals.`
    if (t.kind === 'Bracket') {
      if (t.limit <= m.mark) return 'Set the target above the mark.'
    } else if (buy ? t.limit < t.price : t.limit > t.price)
      return `Set the limit at or ${buy ? 'above' : 'below'} the trigger.`
  }
  if (!buy && t.qty > freeShares(a, m)) return 'Not enough free shares. Cancel other exits first; no shorting.'
  if (buy) {
    if (!Number.isInteger(t.riskBps) || t.riskBps < 1 || t.riskBps > 500 ||
        !Number.isInteger(t.distance) || t.distance < 1 || t.distance >= (t.kind === 'Market' ? m.mark : t.price))
      return 'Use 0.01–5% risk and a positive distance below entry, max two decimals.'
    const { budget, exposure } = plan(a, t)
    if (exposure > budget) return 'Planned loss exceeds your per-order budget. Reduce quantity.'
    const entry = t.kind === 'Market' ? m.asks[0]?.price ?? m.mark : t.kind === 'Stop-limit' ? t.limit! : t.price
    const cost = entry * t.qty
    if (cost + fee(cost) > a.cash) return 'Insufficient cash including estimated fees.'
  }
  if (a.orders.filter(o => o.status === 'Open').length >= 50) return 'Cancel an open order first (50 maximum).'
  return ''
}

export function fillSummary(a: Account, o: Order) {
  let qty = 0, gross = 0, fees = 0
  for (const f of a.fills) {
    if (f.id !== o.id) continue
    qty += f.qty
    gross += f.price * f.qty
    fees += f.fee
  }
  // The rolling transaction history may have dropped earlier fills.
  if (!qty || qty !== o.qty - o.left || !Number.isSafeInteger(gross) || !Number.isSafeInteger(fees)) return
  return { average: gross / qty, fees }
}

function match(a: Account, o: Order) {
  const m = a.markets.find(x => x.symbol === o.symbol)!
  const buy = o.side === 'Buy'
  let limit: number | undefined
  if (o.kind === 'Limit') limit = o.price
  else if (o.kind !== 'Market') {
    if (buy ? m.mark >= o.price : m.mark <= o.price) o.triggered = true
    // Both bracket legs share o.left. Once triggered, only the market exit runs.
    if (!o.triggered && o.kind !== 'Bracket') return
    if (o.kind === 'Stop-limit' || !o.triggered) {
      if (!validPrice(o.limit)) return
      limit = o.limit
    }
  }
  const book = buy ? m.asks : m.bids
  const touch = book[0]?.price
  while (o.left && book.length) {
    const level = book[0]
    const price = level.price
    if (limit !== undefined && (buy ? price > limit : price < limit)) break
    // ceil(gross * 1.001) must fit available cash, even after a gap.
    const affordable = Math.floor(a.cash * 1000 / (1001 * price))
    const qty = Math.min(o.left, level.qty, buy ? affordable : m.shares)
    if (!qty) {
      o.status = 'Cancelled · cash'
      return
    }
    const gross = qty * price
    const charge = fee(gross)
    const basis = buy ? 0 : Math.round(m.basis * qty / m.shares)
    const pnl = buy ? 0 : gross - charge - basis
    m.basis += buy ? gross + charge : -basis
    m.shares += buy ? qty : -qty
    a.cash += (buy ? -gross : gross) - charge
    a.fees += charge
    a.realized += pnl
    o.left -= qty
    level.qty -= qty
    if (!level.qty) book.shift()
    a.fills.unshift({ id: o.id, tick: a.tick, symbol: o.symbol, side: o.side, qty, price,
      fee: charge, slip: Math.abs(price - touch) * qty, pnl, cash: a.cash })
    if (a.fills.length > 300) a.fills.pop()
  }
  if (!o.left) o.status = 'Filled'
  else if (limit === undefined) o.status = 'Cancelled · depth'
}

export type Action = { type: 'tick' } | { type: 'submit'; ticket: Ticket }
  | { type: 'cancel'; id: number } | { type: 'journal'; symbol: SymbolId; text: string }
  | { type: 'reset'; scenario: Scenario }

export function reduce(state: Account, action: Action): Account {
  if (action.type === 'reset') return start(action.scenario)
  const a = structuredClone(state)
  if (action.type === 'tick') {
    a.tick++
    for (const m of a.markets) refresh(m, a.scenario, a.tick)
    for (const o of [...a.orders].reverse()) if (o.status === 'Open') match(a, o)
  } else if (action.type === 'submit') {
    a.error = validate(a, action.ticket)
    if (a.error) return a
    const o = { ...action.ticket, triggered: false, tick: a.tick, id: ++a.serial, left: action.ticket.qty, status: 'Open' }
    a.orders.unshift(o)
    match(a, o)
    a.orders = a.orders.filter((order, i) => i < 100 || order.status === 'Open')
  } else if (action.type === 'cancel') {
    const o = a.orders.find(x => x.id === action.id)
    if (o?.status === 'Open') o.status = 'Cancelled'
  } else if (action.text.trim()) {
    a.journal.unshift({ tick: a.tick, symbol: action.symbol, equity: equity(a), text: action.text.trim() })
    a.journal = a.journal.slice(0, 100)
  }
  a.peak = Math.max(a.peak, equity(a))
  return a
}
