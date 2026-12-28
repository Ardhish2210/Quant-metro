import { useState } from 'react'
import { emptyBook, execute, price, rupees, type Side } from './book'
import './book.css'

export default function OrderBook() {
  const [book, setBook] = useState(emptyBook)
  const [qty, setQty] = useState('1')
  const [before, setBefore] = useState(emptyBook)
  const [round, setRound] = useState(0)
  const bid = book.bids.findIndex(Boolean)
  const ask = book.asks.findIndex(Boolean)
  const valid = Number.isSafeInteger(+qty) && +qty > 0
  function trade(side: Side) {
    setBefore(book)
    setBook(execute(book, side, +qty))
    setRound(round + 1)
  }
  // A new key restarts the flash on the rows that just traded.
  const hit = (now: number, then: number) => now < then && <i key={round} className="book-hit" />
  return <div className="order-book">
    <div className="row">
      <span className="eyebrow">Practice market · Prices in ₹</span>
      <strong>Spread {ask < 0 || bid < 0 ? 'none, one side is empty' : rupees(price(true, ask) - price(false, bid))}</strong>
    </div>
    <table>
      <thead><tr><th>Shares</th><th>Bid ↑</th><th>Ask ↓</th><th>Shares</th></tr></thead>
      <tbody>{book.bids.map((size, i) => <tr key={i}>
        <td>{hit(size, before.bids[i])}<span style={{ width: `${size * 2}%` }} /><b>{size}</b></td>
        <td>{size ? rupees(price(false, i)) : '—'}</td>
        <td>{book.asks[i] ? rupees(price(true, i)) : '—'}</td>
        <td>{hit(book.asks[i], before.asks[i])}<span style={{ width: `${book.asks[i] * 2}%` }} /><b>{book.asks[i]}</b></td>
      </tr>)}</tbody>
    </table>
    <div className="row">
      <label>Shares <input type="number" min="1" value={qty} onChange={e => setQty(e.target.value)} /></label>
      <button disabled={!valid} onClick={() => trade('buy')}>Buy at market</button>
      <button disabled={!valid} onClick={() => trade('sell')}>Sell at market</button>
      <button onClick={() => { setBefore(emptyBook); setBook(emptyBook); setQty('1') }}>Reset book</button>
    </div>
    <div role="status">
      <span key={round} className="book-message">{valid ? book.message : 'Type a whole number of shares, 1 or more.'}</span>
      <div>Position: <b>{book.position}</b> · {book.position ? 'Cash flow' : 'Net result'}: <b>{rupees(book.cash)}</b></div>
    </div>
    <small>There are no fees here, and nobody adds new orders. A position below zero means you sold borrowed shares. Shares you still hold are worth something too, and the cash figure does not count them.</small>
  </div>
}
