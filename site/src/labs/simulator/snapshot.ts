import type { PracticeSnapshot } from '../../buff/practice'
import { capital, equity, fillSummary, freeShares, type Account } from './engine'

export function snapshot(account: Account): PracticeSnapshot {
  const value = equity(account)
  const result: PracticeSnapshot = {
    tick: account.tick, cash: account.cash, equity: value, net: value - capital,
    realized: account.realized, fees: account.fees, drawdown: 100 * (1 - value / account.peak),
    holdings: account.markets.filter(m => m.shares > 0).map(m => ({
      symbol: m.symbol, shares: m.shares, free: freeShares(account, m), mark: m.mark,
    })),
  }
  const fill = account.fills[0]
  if (fill) {
    const { symbol, id, qty, tick, price, side, fee } = fill
    result.fill = { symbol, id, qty, tick, price, side, fee }
  }
  const latest = account.orders[0]
  if (latest) {
    const market = account.markets.find(m => m.symbol === latest.symbol)!
    const { id, symbol, kind, side, qty, left, price, limit, status, triggered, tick, distance, riskBps } = latest
    const summary = fillSummary(account, latest)
    result.last = {
      order: { id, symbol, kind, side, qty, left, price, limit, status, triggered, tick, distance, riskBps },
      mark: market.mark, touch: (side === 'Buy' ? market.asks : market.bids)[0]?.price,
      totals: summary && {
        ...summary,
        slip: account.fills.reduce((total, f) => f.id === id ? total + f.slip : total, 0),
      },
    }
  }
  return result
}
