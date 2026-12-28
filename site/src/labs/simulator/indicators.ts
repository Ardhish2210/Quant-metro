export function candles(prices: number[], tick: number, size: number) {
  const first = tick - prices.length + 1
  // Tick 0 closes the pre-session. Skip any clipped bucket at the left edge.
  const offset = Math.ceil((first - 1) / size) * size + 1 - first
  const bars = []
  for (let i = offset; i < prices.length; i += size) {
    const marks = prices.slice(i, i + size)
    bars.push({
      start: first + i, count: marks.length, complete: marks.length === size,
      open: marks[0], high: Math.max(...marks), low: Math.min(...marks), close: marks.at(-1)!,
    })
  }
  return bars
}

// Plain rolling averages, as in the course. Keep all price distances in paise.
export function studies(bars: ReturnType<typeof candles>, period: number) {
  return bars.map((bar, i) => {
    if (!bar.complete || i + 1 < period) return undefined
    const start = i + 1 - period
    const window = bars.slice(start, i + 1)
    const sma = window.reduce((sum, b) => sum + b.close, 0) / period
    const variance = window.reduce((sum, b) => sum + (b.close - sma) ** 2, 0) / period
    const width = 2 * Math.sqrt(variance)
    const bands = { sma, lower: sma - width, upper: sma + width }
    // Both changes and true ranges require the close preceding the window.
    if (!start) return { ...bands, momentum: undefined }
    let rises = 0, falls = 0, range = 0
    for (let j = start; j <= i; j++) {
      const { high, low, close } = bars[j]
      const previous = bars[j - 1].close
      rises += Math.max(0, close - previous)
      falls += Math.max(0, previous - close)
      range += Math.max(high, previous) - Math.min(low, previous)
    }
    const rsi = rises + falls ? 100 * rises / (rises + falls) : 50
    return { ...bands, momentum: { rsi, atr: range / period } }
  })
}
