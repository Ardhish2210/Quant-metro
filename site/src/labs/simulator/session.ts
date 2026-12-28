import { createStore } from 'zustand/vanilla'
import { capital, equity, freeShares, reduce, start, type Account, type Action } from './engine'
import { scenarios, symbols } from './feed'

const key = 'quant-metro:simulator:v1'
const unavailable = 'Tab storage is unavailable. Export the session before leaving this page.'
const unreadable = 'Could not read the saved simulator. This practice session is temporary until you press Reset.'
type Session = { account: Account; warning: string; dispatch: (action: Action) => void }

function natural(n: number) {
  return Number.isSafeInteger(n) && n >= 0
}

function valid(a: Account) {
  if (!a || !scenarios.includes(a.scenario) || !natural(a.tick) || !natural(a.serial)
    || !natural(a.cash) || !natural(a.peak) || !natural(a.fees) || !Number.isSafeInteger(a.realized)
    || typeof a.error !== 'string' || !Array.isArray(a.markets) || a.markets.length !== symbols.length
    || !Array.isArray(a.orders) || !Array.isArray(a.journal) || !Array.isArray(a.fills)) return false
  if (!a.orders.every(o => o && natural(o.id) && o.id <= a.serial && symbols.includes(o.symbol)
    && ['Buy', 'Sell'].includes(o.side) && ['Market', 'Limit', 'Stop', 'Stop-limit', 'Bracket'].includes(o.kind)
    && ['Open', 'Filled', 'Cancelled', 'Cancelled · cash', 'Cancelled · depth'].includes(o.status)
    && natural(o.qty) && natural(o.left) && o.left <= o.qty && natural(o.price)
    && natural(o.tick) && natural(o.riskBps) && natural(o.distance) && typeof o.note === 'string'
    && (!['Stop-limit', 'Bracket'].includes(o.kind) || (o.limit !== undefined && natural(o.limit) && o.limit > 0)))) return false
  if (!a.markets.every((m, i) => m && m.symbol === symbols[i] && natural(m.mark) && m.mark > 0
    && natural(m.basis) && natural(m.shares) && freeShares(a, m) >= 0
    && Array.isArray(m.prices) && m.prices.length === 160 + a.tick % 4 && m.prices.at(-1) === m.mark
    && m.prices.every(n => natural(n) && n > 0)
    && [m.bids, m.asks].every(book => Array.isArray(book) && book.length <= 5
      && book.every(l => l && natural(l.qty) && l.qty > 0 && natural(l.price) && l.price > 0)))) return false
  if (!a.fills.every(f => f && symbols.includes(f.symbol) && ['Buy', 'Sell'].includes(f.side)
    && [f.id, f.tick, f.qty, f.price, f.fee, f.slip, f.cash].every(natural) && Number.isSafeInteger(f.pnl))
    || !a.journal.every(n => n && symbols.includes(n.symbol) && natural(n.tick) && natural(n.equity)
      && typeof n.text === 'string')) return false
  const basis = a.markets.reduce((total, m) => total + m.basis, 0)
  return a.peak >= capital && a.peak >= equity(a) && a.cash + basis === capital + a.realized
}

function load() {
  let raw: string | null
  try {
    raw = sessionStorage.getItem(key)
  } catch (error) {
    if (!(error instanceof DOMException)) throw error
    return { account: start(), warning: unavailable }
  }
  if (raw === null) return { account: start(), warning: '' }
  try {
    const account: Account = JSON.parse(raw)
    if (valid(account)) return { account, warning: '' }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
  }
  return { account: start(), warning: unreadable }
}

export function createSession() {
  return createStore<Session>()((set, get) => ({
    ...load(),
    dispatch(action) {
      const previous = get()
      const account = reduce(previous.account, action)
      // Don't replace a damaged session with a blank one just by opening Practice.
      if (previous.warning && action.type !== 'reset') {
        set({ account })
        return
      }
      try {
        sessionStorage.setItem(key, JSON.stringify(account))
      } catch (error) {
        if (!(error instanceof DOMException)) throw error
        set({ account, warning: unavailable })
        return
      }
      set({ account, warning: '' })
    },
  }))
}
