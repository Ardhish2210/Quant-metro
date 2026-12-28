export const fmt = (v: number, digits = 2) => v.toFixed(digits)
export const pct = (v: number) => `${fmt(v * 100)}%`

export const series = <T,>(length: number, fn: (i: number) => T) =>
  Array.from({ length }, (_, i) => fn(i))
const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)

export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
}

export function search(count: number, seed: number, lagged: boolean) {
  const rng = random(seed)
  const start = 10000 // fixed warm-up keeps the same observations across search sizes
  const up = series(start + 400, () => rng() < .5)
  let best = -1
  let winner = 0
  const later: number[] = []
  const train: number[] = []
  const record: number[] = []
  const validation: number[] = []
  for (let lag = 1; lag <= count; lag++) {
    let hits = 0
    for (let t = start; t < start + 400; t++) {
      const forecast = lagged ? up[t - lag] : rng() < .5
      if (forecast === up[t]) hits++
      if (t === start + 199) {
        train.push(hits / 2)
        if (hits > best) {
          best = hits
          winner = lag
        }
        hits = 0
      }
    }
    later.push(hits / 2)
    if (lag % Math.ceil(count / 100) === 0 || lag === count) {
      record.push(best / 2)
      validation.push(later[winner - 1])
    }
  }
  return { winner, train, later, record, validation }
}

export function kelly(p: number, odds: number) {
  return Math.max(0, p - (1 - p) / odds)
}

export function bets(p: number, odds: number, f: number, seed: number) {
  const rng = random(seed)
  let log = 0, peak = 0, drop = 0
  const path = [0]
  for (let t = 0; t < 100; t++) {
    log += Math.log1p(rng() < p ? f * odds : -f)
    peak = Math.max(peak, log)
    drop = Math.max(drop, 1 - Math.exp(log - peak))
    path.push(log)
  }
  const growth = Math.expm1(p * Math.log1p(f * odds) + (1 - p) * Math.log1p(-f))
  return { path, drop, growth, average: f * (p * odds - (1 - p)) }
}

export function pair(ratio: number, jump: number) {
  const rng = random(42)
  let base = 100, noise = 0
  const b = series(80, () => base += .18 + 3 * (rng() - .5))
  const a = b.map((v, i) => v + (noise = .75 * noise + 4 * (rng() - .5)) + (i >= 55 ? jump : 0))
  const gap = a.map((v, i) => v - ratio * b[i])
  const history = gap.slice(0, 40)
  const centre = sum(history) / 40
  const sd = Math.sqrt(sum(history.map(v => (v - centre) ** 2)) / 40)
  const z = gap.map(v => (v - centre) / sd)
  const crossings = z.filter((v, i) => i > 0 && (v >= 0) !== (z[i - 1] >= 0)).length
  return { a, b, gap, centre, z, crossings }
}

export function portfolio(a: number, b: number, rho: number) {
  // Annual means and volatilities in percentage points. Utility = mean − 3σ²/2 in decimals.
  const mixes = series(101, weight => {
    const x = weight * .18, y = (100 - weight) * .18
    const risk = Math.sqrt(x * x + y * y + 2 * rho * x * y)
    const mean = (a * weight + b * (100 - weight)) / 100
    return { weight, risk, mean, utility: mean - .015 * risk ** 2 }
  })
  return { mixes, best: mixes.reduce((m, v) => v.utility > m.utility ? v : m) }
}

export function validate(horizon: number, seed: number) {
  const rng = random(seed)
  const changes = series(120 + horizon, () => rng() - .5)
  const labels = series(120, i => sum(changes.slice(i, i + horizon)) > 0)
  // Nearest training date classifier, ties go to the earlier date.
  function fold(purge: boolean) {
    const hits = series(6, k => {
      const start = k * 20, end = start + 19
      const left = start - (purge ? horizon : 1)
      const right = end + (purge ? horizon : 1)
      return sum(series(20, j => {
        const t = start + j
        const nearest = left < 0 || (right < 120 && right - t < t - left) ? right : left
        return Number(labels[t] === labels[nearest])
      })) * 5
    })
    return { hits, accuracy: sum(hits) / 6 }
  }
  return { ordinary: fold(false), purged: fold(true) }
}

export function delta(spot: number, days: number, vol: number) {
  if (!days) return spot === 100 ? .5 : Number(spot > 100)
  const s = vol * Math.sqrt(days / 252)
  const d = Math.log(spot / 100) / s + s / 2
  const t = 1 / (1 + .2316419 * Math.abs(d))
  const tail = Math.exp(-d * d / 2) / Math.sqrt(2 * Math.PI) * t *
    (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return d >= 0 ? 1 - tail : tail
}

export function hedge(days: number[], vol: number, seed: number) {
  const rng = random(seed)
  let spot = 100, shares = 0, trades = 0, turnover = 0
  return days.map((rebalance, i) => {
    if (i) spot *= Math.exp(vol * Math.sqrt(12 / 252) * (rng() - .5) - vol ** 2 / 504)
    const call = delta(spot, 30 - i, vol)
    const before = call + shares
    if (rebalance && before !== 0) {
      shares = -call
      trades++
      turnover += Math.abs(before) * spot
    }
    return { spot, call, shares, before, net: call + shares, trades, turnover }
  })
}

export const opening = { mid: 100, inventory: 0, cash: 0, basis: 0, realized: 0, closed: 0, fill: 'Nobody has traded yet' }

export function quote(book: typeof opening, half: number, shift: number, flow: number, move: number) {
  const side = flow <= shift - half ? 1 : flow >= shift + half ? -1 : 0
  const price = book.mid + shift - side * half
  const inventory = book.inventory + side
  const closing = side * book.inventory < 0
  const basis = !inventory ? 0 : !side || closing ? book.basis :
    (book.basis * book.inventory + price * side) / inventory
  return {
    inventory, basis, mid: book.mid + move, cash: book.cash - side * price,
    realized: book.realized + (closing ? side * (book.basis - price) : 0),
    closed: book.closed + Number(closing),
    fill: side ? `${side > 0 ? 'Bought' : 'Sold'} one at ₹${price.toFixed(2)}` : 'Nobody traded this time',
  }
}

export function sliceOrder(size: number, impact: number, vwap: boolean) {
  const volume = [3000, 1800, 1200, 900, 900, 1200, 1500, 1500]
  const prices = [100, 100.2, 100.5, 100.7, 100.45, 100.4, 100.3, 100.1]
  const market = sum(volume.map((v, i) => v * prices[i])) / sum(volume)
  const quantities = volume.map(v => size * (vwap ? v / sum(volume) : 1 / volume.length))
  const cost = quantities.map((q, i) => impact * q / volume[i])
  const average = (values: number[]) => sum(values.map((v, i) => v * quantities[i])) / size
  return { quantities, market, impact: average(cost), fill: average(prices) + average(cost) }
}
