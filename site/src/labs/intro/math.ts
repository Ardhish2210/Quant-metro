export const recovery = (loss: number) => loss / (1 - loss)
export const cagr = (start: number, end: number, years: number) => (end / start) ** (1 / years) - 1
export const expectancy = (p: number, win: number, loss: number) => p * win - (1 - p) * loss

export function shares(account: number, risk: number, entry: number, stop: number) {
  const distance = Math.abs(entry - stop)
  return distance > 0 ? Math.floor(account * risk / distance) : 0
}

function normal(x: number) {
  const t = 1 / (1 + .2316419 * Math.abs(x))
  const tail = Math.exp(-x*x/2) / Math.sqrt(2*Math.PI) * t *
    (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return x < 0 ? tail : 1 - tail
}

export function blackScholes(spot: number, strike: number, rate: number, vol: number, years: number) {
  const pv = strike * Math.exp(-rate * years)
  const sd = vol * Math.sqrt(years)
  const d = sd ? Math.log(spot / pv) / sd + sd / 2 : 0
  const call = sd ? spot * normal(d) - pv * normal(d - sd) : Math.max(0, spot - pv)
  return { call, put: call + pv - spot }
}

export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function drawdown(path: number[]) {
  let top = 0, peak = 0, trough = 0, loss = 0
  path.forEach((value, i) => {
    if (value > path[top]) top = i
    const dip = 1 - value / path[top]
    if (dip > loss) {
      peak = top
      trough = i
      loss = dip
    }
  })
  const restored = path.findIndex((v, i) => i > trough && v >= path[peak])
  return { peak, trough, loss, restored }
}

export const defaults = { seed: 42, chance: 40, win: 2, loss: 1, risk: 3, floor: 70, trades: 100 }

export function simulate({ seed, chance, win, loss, risk, floor, trades }: typeof defaults) {
  const random = seeded(seed)
  let touched = 0, below = 0, total = 0
  const paths = Array.from({ length: 1000 }, () => {
    const path = [100]
    for (let i = 0; i < trades; i++) {
      const r = random() < chance / 100 ? win : -loss
      total += r
      path.push(path[i] * (1 + risk * r / 100))
    }
    if (path.some(v => v <= floor)) touched++
    if (path[trades] <= floor) below++
    return path
  }).sort((a, b) => a[trades] - b[trades])
  const dips = paths.map(drawdown)
  const recovered = dips.findIndex(d => d.loss > 0 && d.restored >= 0)
  const underwater = dips.findIndex(d => d.loss > 0 && d.restored < 0)
  return { paths, touched, below, recovered, underwater, average: total / (1000 * trades) }
}
