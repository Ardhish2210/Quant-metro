import { capital, equity, type Account } from './engine'

type Exit = Pick<Account['fills'][number], 'id' | 'symbol' | 'qty' | 'pnl' | 'tick'> & { fills: number }

export function review(account: Account) {
  const orders = new Map(account.orders.map(order => [order.id, order]))
  const sells = new Map<number, Exit>()
  let fees = 0
  let slip = 0
  for (const fill of account.fills) {
    fees += fill.fee
    slip += fill.slip
    if (fill.side !== 'Sell') continue
    const { id, symbol, tick } = fill
    const exit = sells.get(id) ?? { id, symbol, tick, qty: 0, pnl: 0, fills: 0 }
    exit.qty += fill.qty
    exit.pnl += fill.pnl
    exit.fills++
    sells.set(id, exit)
  }

  // Newest fill first, even when a resting order executed across several ticks.
  const exits = [...sells.values()].filter(exit => {
    const order = orders.get(exit.id)
    return order?.side === 'Sell' && order.status !== 'Open' && order.qty - order.left === exit.qty
  })
  const wins = exits.filter(exit => exit.pnl > 0).length
  const losses = exits.filter(exit => exit.pnl < 0).length
  const total = exits.reduce((sum, exit) => sum + exit.pnl, 0)
  const count = exits.length
  const value = equity(account)
  const basis = account.markets.reduce((sum, market) => sum + market.basis, 0)
  const marked = value - account.cash
  // Every execution incurs at least one paisa, so even exactly 300 fills can be verified.
  const complete = fees === account.fees
  return {
    exits, wins, losses, flat: count - wins - losses, excluded: sells.size - count,
    profitable: count ? 100 * wins / count : null,
    mean: count ? total / count : null,
    fees, slip, sessionSlip: complete ? slip : null, sessionCost: complete ? fees + slip : null,
    value, marked, basis, unrealized: marked - basis, net: value - capital,
  }
}

export function exportReview(account: Account) {
  const { value, unrealized, sessionSlip } = review(account)
  return JSON.stringify({
    source: 'Paper simulator · synthetic prices',
    units: 'Integer INR paise (100 = ₹1), whole shares, simulation ticks. Newest first.',
    history: 'Latest 300 fills and 100 journal notes. Session totals cover all ticks. Null means unavailable.',
    definitions: 'Slippage is per fill vs best quote at match start. Sell P&L includes fees and allocated entry cost.',
    scenario: account.scenario, tick: account.tick,
    session: {
      capital, cash: account.cash, equity: value, realized: account.realized, unrealized,
      fees: account.fees, slippage: sessionSlip,
    },
    transactions: account.fills.map(({ id, tick, symbol, side, qty, price, fee, slip, pnl, cash }) => ({
      orderId: id, tick, symbol, side, shares: qty, pricePerShare: price, fee,
      slippage: slip, realized: pnl, cashAfter: cash,
    })),
    journal: account.journal.map(({ tick, symbol, text, equity }) => ({ tick, symbol, text, equity })),
  }, null, 2)
}
