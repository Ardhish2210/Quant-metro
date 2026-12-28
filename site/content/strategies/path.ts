// Made-up prices for the animations. Joins [day, price] points with straight lines and a small wobble.
export function path(points: [day: number, price: number][], wobble = 1) {
  const prices: number[] = []
  for (let i = 1; i < points.length; i++) {
    const [[from, low], [to, high]] = [points[i - 1], points[i]]
    for (let day = from; day < to || (i === points.length - 1 && day === to); day++) {
      prices.push(low + (high - low) * (day - from) / (to - from) + wobble * Math.sin(day * 1.9))
    }
  }
  return prices.map(price => Math.round(price * 100) / 100)
}

// The average of the last `days` prices, starting from the day numbered `from` (counted from 0).
export const average = (prices: number[], days: number, from = days - 1) => prices.slice(from).map((_, i) =>
  Math.round(prices.slice(from + i - days + 1, from + i + 1).reduce((sum, price) => sum + price, 0) / days * 100) / 100)
