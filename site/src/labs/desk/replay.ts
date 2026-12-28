export const key = 'quant-metro.desk.v1'
export const kinds = ['Market', 'Limit', 'Stop', 'Stop-limit'] as const
export const moods = ['Calm', 'Confident', 'Anxious', 'Frustrated', 'Fear of missing out']
export const sessions = ['Mon AM', 'Mon PM', 'Tue AM', 'Tue PM', 'Wed AM', 'Wed PM', 'Thu AM', 'Thu PM', 'Fri AM', 'Fri PM']
export type Order = {
  kind: typeof kinds[number]
  side: 'Buy' | 'Sell'
  qty: number
  limit: number
  stop: number
  reason: string
  mood: string
  breach: string
}
export type Action = 'step' | 'cancel' | { order: Order } | { review: string }
type Fill = Order & { tick: number; pnl: number | null }
type Pending = Order & { triggered: boolean }
export type Book = {
  tick: number
  cash: number
  pending?: Pending
  position?: Fill
  fills: Fill[]
  equity: number[]
  reviews: string[]
  message: string
}

// Integer paise. A fixed pre-roll gives the first decision a price history.
export function price(tick: number) {
  let seed = Math.imul(tick + 100, 0x45d9f3b)
  seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b)
  return 50000 + Math.round(1800 * Math.sin(tick / 5) + 900 * Math.sin(tick / 2)) + seed % 650
}

const format = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
export const money = (paise: number) => format.format(paise / 100)
export const week = (tick: number) => Math.floor(tick / sessions.length) + 1
export const stamp = (tick: number) => `Week ${week(tick)} · ${sessions[tick % sessions.length]}`
export const due = (b: Book) => (b.tick + 1) % sessions.length === 0
export const initial: Book = {
  tick: 0, cash: 10000000, equity: [10000000], fills: [], reviews: [],
  message: 'Fill in the form to trade, or press Next quote to see the next price.',
}

function check(ok: unknown, message = 'Invalid replay data.'): asserts ok {
  if (!ok) throw new Error(message)
}
function text(value: string, optional = false) {
  return typeof value === 'string' && value.length <= 240 && (optional || !!value.trim())
}

function place(b: Book, o: Order) {
  check(!b.pending && o.side === (b.position ? 'Sell' : 'Buy') && kinds.includes(o.kind))
  check(Number.isInteger(o.qty) && o.qty > 0 && o.qty <= 10000 && (!b.position || b.position.qty === o.qty),
    'Choose 1–10,000 whole shares. Exits close the full position.')
  check(text(o.reason) && text(o.breach, true) && moods.includes(o.mood), 'Add a reason and choose your emotion.')
  const valid = (v: number) => Number.isInteger(v) && v > 0 && v <= 100000000
  check((o.kind.includes('imit') ? valid(o.limit) : o.limit === 0) &&
    (o.kind.startsWith('Stop') ? valid(o.stop) : o.stop === 0), 'Use prices between ₹0.01 and ₹10,00,000.')
  const buy = o.side === 'Buy'
  check(!o.stop || (buy ? o.stop > price(b.tick) : o.stop < price(b.tick)),
    buy ? 'Set a buy stop above the quote.' : 'Set a sell stop below the quote.')
  check(!buy || o.qty * (o.limit || o.stop || price(b.tick)) <= b.cash, 'Not enough virtual cash. Reduce the quantity.')
  b.pending = { ...o, triggered: false }
}

function match(b: Book) {
  const o = b.pending
  if (!o) return
  const p = price(b.tick)
  const buy = o.side === 'Buy'
  if (o.stop && !o.triggered) {
    if (buy ? p < o.stop : p > o.stop) return
    o.triggered = true
  }
  if (o.limit && (buy ? p > o.limit : p < o.limit)) return
  b.pending = undefined
  if (buy && o.qty * p > b.cash) {
    b.message = 'Order cancelled. The price jumped and you no longer have enough cash.'
    return
  }
  const pnl = b.position ? (p - price(b.position.tick)) * o.qty : null
  const fill = { ...o, tick: b.tick, pnl }
  b.cash += (buy ? -1 : 1) * p * o.qty
  b.position = buy ? fill : undefined
  b.fills.push(fill)
  b.message = `${o.side} filled · ${o.qty} at ${money(p)}. Saved in your journal.`
}

// Mutates only an isolated replay or a copy prepared by advance().
function apply(b: Book, action: Action) {
  if (typeof action === 'object' && 'review' in action) {
    check(due(b))
    check(typeof action === 'object' && text(action.review), 'Write one takeaway for next week.')
    b.reviews.push(action.review)
    b.message = 'Review saved. Your next week is ready.'
  } else if (action === 'step') {
    check(!due(b))
    b.message = `${stamp(b.tick + 1)} · ${money(price(b.tick + 1))}`
  } else if (action === 'cancel') {
    check(b.pending)
    b.pending = undefined
    b.message = 'Order cancelled.'
    return
  } else {
    place(b, action.order)
    b.message = 'Your order is waiting. Press Next quote to move on.'
    match(b)
    return
  }
  b.tick++
  b.equity.push(b.cash + (b.position?.qty ?? 0) * price(b.tick))
  match(b)
}

export function advance(book: Book, action: Action) {
  const b = {
    ...book, pending: book.pending && { ...book.pending },
    fills: [...book.fills], equity: [...book.equity], reviews: [...book.reviews],
  }
  apply(b, action)
  return b
}

export function encode(actions: Action[]) {
  return JSON.stringify({ version: 1, actions })
}

export function restore(raw: string) {
  check(raw.length <= 2000000)
  const data = JSON.parse(raw)
  check(data.version === 1 && Array.isArray(data.actions) && data.actions.length <= 50000)
  const book: Book = { ...initial, fills: [], reviews: [], equity: [...initial.equity] }
  for (const action of data.actions) apply(book, action)
  return { book, actions: data.actions as Action[] }
}

export function stats(book: Book, period?: number) {
  const fills = book.fills.filter(f => !period || week(f.tick) === period)
  const closed = fills.flatMap(f => f.pnl === null ? [] : [f.pnl])
  const breaks = fills.filter(f => f.breach.trim()).length
  const start = period ? (period - 1) * sessions.length : 0
  let peak = book.equity[start] ?? book.cash
  let drawdown = 0
  for (const value of book.equity.slice(start, period ? start + sessions.length : undefined)) {
    peak = Math.max(peak, value)
    drawdown = Math.max(drawdown, (peak - value) / peak)
  }
  return {
    fills, breaks, drawdown, count: closed.length,
    adherence: fills.length ? 1 - breaks / fills.length : null,
    winRate: closed.length ? closed.filter(x => x > 0).length / closed.length : null,
    expectancy: closed.length ? closed.reduce((sum, x) => sum + x, 0) / closed.length : null,
  }
}
