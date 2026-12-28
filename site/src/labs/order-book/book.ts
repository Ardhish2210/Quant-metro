export type Side = 'buy' | 'sell'
export const emptyBook = {
  bids: [10, 25, 50], asks: [10, 25, 50], cash: 0, position: 0,
  message: 'Try this first: buy one share and sell it straight back.',
}

// All fills and cash balances are in paise. No assumption about undisplayed depth.
export const price = (buy: boolean, level: number) => 10000 + (buy ? 10 : -10) * (level + 1)
export const rupees = (amount: number) => `${amount < 0 ? '−' : ''}₹${Math.abs(amount / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function execute(book: typeof emptyBook, side: Side, qty: number) {
  if (!Number.isSafeInteger(qty) || qty < 1) throw new RangeError('Choose a positive whole number of shares.')
  const buy = side === 'buy'
  const levels = buy ? 'asks' : 'bids'
  const sizes = book[levels].slice()
  let gross = 0
  let filled = 0
  const report: string[] = []
  sizes.forEach((size, i) => {
    const take = Math.min(qty - filled, size)
    if (take > 0) {
      sizes[i] -= take
      filled += take
      gross += take * price(buy, i)
      report.push(`${take} at ${rupees(price(buy, i))}`)
    }
  })
  const message = filled
    ? `${buy ? 'Bought' : 'Sold'} ${report.join(', ')}. Average ${rupees(gross / filled)}.`
    : 'Nobody is left on this side. Press Reset book to bring the orders back.'
  return {
    ...book, [levels]: sizes, position: book.position + (buy ? filled : -filled),
    cash: book.cash + (buy ? -gross : gross),
    message: message + (filled < qty ? ` The other ${qty - filled} found nobody to trade with.` : ''),
  }
}
