import type { BuildId } from '../../content/model'

export type Bar = [open: number, high: number, low: number, close: number, bOpen: number, bClose: number]
export type Settings = { build: BuildId; fee: number; slip: number }
type Trade = { entry: number; exit: number; side: number; profit: number }

function mean(xs: number[]) {
  return xs.reduce((a, b) => a + b, 0) / xs.length
}

function sample(equity: number[], hold: number[], trades: Trade[], start: number, end: number) {
  const before = equity[start - 1] ?? 100
  let peak = before, drawdown = 0
  for (let i = start; i < end; i++) {
    peak = Math.max(peak, equity[i])
    drawdown = Math.min(drawdown, equity[i] / peak - 1)
  }
  const closed = trades.filter(t => t.exit >= start && t.exit < end)
  return {
    net: equity[end - 1] / before - 1,
    benchmark: hold[end - 1] / (hold[start - 1] ?? 100) - 1,
    drawdown, count: closed.length,
    winRate: closed.length ? closed.filter(t => t.profit > 0).length / closed.length : null,
  }
}

export function backtest(bars: Bar[], { build, fee, slip }: Settings) {
  const pair = build === 'pairs'
  const cost = (fee + slip) / 10000
  const equity: number[] = [], hold: number[] = [], trades: Trade[] = []
  const closes: number[] = [], spread: number[] = []
  let cash = 100, a = 0, b = 0, side = 0, target = 0, entry = 0, capital = 0
  let gain = 0, loss = 0, atr = 0, stop = 0

  for (const [i, [open, high, low, c, bo, bc]] of bars.entries()) {
    // Execute only yesterday's order. Fixed units until exit; costs on actual turnover.
    if (target !== side) {
      if (side) {
        cash += a * open + b * bo - cost * (Math.abs(a * open) + Math.abs(b * bo))
        trades.push({ entry, exit: i, side, profit: cash / capital - 1 })
        a = b = 0
      } else {
        entry = i
        capital = cash
        const gross = capital / (1 + cost)
        a = target * gross / (pair ? 2 : 1) / open
        b = pair ? -target * gross / 2 / bo : 0
        cash = pair ? capital - gross * cost : 0
        stop = open - 2 * atr
      }
      side = target
    }
    const value = cash + a * c + b * bc
    const passive = 100 / (1 + cost) * c / bars[0][0]
    if (!(value > 0 && passive > 0 && Number.isFinite(value + passive))) {
      throw new Error('Account exhausted or price range too extreme. Try another series.')
    }
    equity.push(value)
    hold.push(passive)
    closes.push(c)

    switch (build) {
      case 'ma':
        if (i >= 49) target = Number(mean(closes.slice(-20)) > mean(closes.slice(-50)))
        break
      case 'high':
        if (i >= 251) target = Number(c >= 0.95 * Math.max(...closes.slice(-252)))
        break
      case 'rsi': {
        if (!i) break
        const change = c - closes[i - 1]
        gain = (gain + Math.max(change, 0)) / (i === 1 ? 1 : 2)
        loss = (loss + Math.max(-change, 0)) / (i === 1 ? 1 : 2)
        if (i >= 2 && gain + loss > 0) {
          const rsi = 100 * gain / (gain + loss)
          if (rsi < 10) target = 1
          if (rsi > 70) target = 0
        }
        break
      }
      case 'donchian': {
        const prev = closes[i - 1] ?? c
        const range = Math.max(high, prev) - Math.min(low, prev)
        const n = Math.min(i + 1, 14)
        atr += (range - atr) / n
        if (i < 20) break
        if (side) {
          const floor = Math.min(...bars.slice(i - 10, i).map(row => row[2]))
          if (c < floor || c <= stop) target = 0
        } else if (c > Math.max(...bars.slice(i - 20, i).map(row => row[1]))) target = 1
        break
      }
      case 'pairs': {
        const ratio = Math.log(c / bc)
        spread.push(ratio)
        if (i < 59) break
        const window = spread.slice(-60)
        const center = mean(window)
        const sd = Math.sqrt(mean(window.map(x => (x - center) ** 2)))
        const z = sd > 1e-12 ? (ratio - center) / sd : 0
        if (side) {
          if (side * z >= 0) target = 0
        } else if (Math.abs(z) >= 2) target = -Math.sign(z)
        break
      }
    }
  }
  const split = Math.floor(bars.length * 0.7)
  return {
    equity, hold, trades, side, split,
    train: sample(equity, hold, trades, 0, split),
    test: sample(equity, hold, trades, split, bars.length),
  }
}
