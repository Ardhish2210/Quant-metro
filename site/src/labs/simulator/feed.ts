export const symbols = ['FLUXA', 'KITEQ', 'MOSS9'] as const
export type SymbolId = typeof symbols[number]
export const scenarios = ['Range', 'Volatile', 'Gap shock'] as const
export type Scenario = typeof scenarios[number]
export type Level = { price: number; qty: number }
export type Market = {
  symbol: SymbolId
  prices: number[]
  mark: number
  bids: Level[]
  asks: Level[]
  shares: number
  basis: number
}

// Independent streams keep the replay identical regardless of trading activity.
function quote(m: Market, scenario: Scenario, tick: number) {
  const i = symbols.indexOf(m.symbol)
  const anchor = [24500, 81050, 6875][i]
  let seed = Math.imul(tick + 901, 2654435761) ^ Math.imul(i + 1, 1597334677)
  function random() {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0
    return (seed >>> 0) / 4294967296
  }
  const shock = scenario === 'Gap shock' && tick % 36 === 12
  const wild = scenario === 'Volatile' || shock
  const move = shock ? (tick % 72 === 12 ? -0.075 : 0.075)
    : (random() - 0.5) * (wild ? 0.032 : 0.005) * (1 + i / 4)
  m.mark = Math.max(1000, Math.round((m.mark || anchor) + anchor * move + (anchor - (m.mark || anchor)) * 0.017))
  m.prices.push(m.mark)
  if (m.prices.length === 164) m.prices.splice(0, 4)
  const step = Math.ceil(anchor * (wild ? 0.001 : 0.0002))
  const half = Math.ceil(step * (0.5 + random()))
  const levels = (sign: number) => Array.from({ length: 5 }, (_, n) => ({
    price: m.mark + sign * (half + n * step),
    qty: 1 + Math.floor(random() * (wild ? 12 : 48) * (1 + n / 3)),
  }))
  m.bids = levels(-1)
  m.asks = levels(1)
}

export function openMarket(symbol: SymbolId, scenario: Scenario): Market {
  const market: Market = { symbol, prices: [], mark: 0, bids: [], asks: [], shares: 0, basis: 0 }
  for (let t = -159; t <= 0; t++) quote(market, scenario, t)
  return market
}

export function refresh(m: Market, scenario: Scenario, tick: number) {
  quote(m, scenario, tick)
}
