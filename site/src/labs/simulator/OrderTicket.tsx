import { useState, type Dispatch } from 'react'
import { fillSummary, freeShares, money, plan, reduce, validate, type Account, type Action, type Ticket } from './engine'
import type { Market } from './feed'

function decimal(value: string) {
  return /^(?:\d+|\d*\.\d{1,2})$/.test(value) ? Math.round(Number(value) * 100) : 0
}

export function OrderTicket({ account, market, dispatch }: {
  account: Account; market: Market; dispatch: Dispatch<Action>
}) {
  const [side, setSide] = useState<Ticket['side']>('Buy')
  const [kind, setKind] = useState<Ticket['kind']>('Market')
  const [quantity, setQuantity] = useState('10')
  const [price, setPrice] = useState('')
  const [limit, setLimit] = useState('')
  const [risk, setRisk] = useState('1')
  const [distance, setDistance] = useState('5')
  const [note, setNote] = useState('')
  const buy = side === 'Buy'
  const free = freeShares(account, market)
  const paired = kind === 'Stop-limit' || kind === 'Bracket'
  const ticket: Ticket = {
    symbol: market.symbol, kind, side, note: note.trim(),
    qty: /^\d+$/.test(quantity) ? Number(quantity) : 0,
    price: kind === 'Market' ? 0 : decimal(price),
    ...(paired && { limit: decimal(limit) }),
    riskBps: buy ? decimal(risk) : 0, distance: buy ? decimal(distance) : 0,
  }
  const { budget, exposure, size } = plan(account, ticket)
  const problem = validate(account, ticket)
  const preview = !problem && (kind === 'Market' || kind === 'Limit') ? reduce(account, { type: 'submit', ticket }) : null
  const fills = preview && fillSummary(preview, preview.orders[0])
  const latest = account.orders[0]
  return <form aria-label="Order ticket" tabIndex={-1} className="sim-card sim-ticket" onSubmit={e => {
    e.preventDefault()
    dispatch({ type: 'submit', ticket })
  }}>
    <div className="sim-row"><h2>Order ticket</h2><b>{market.symbol}</b></div>
    <div className="sim-pair sim-touch">
      {[market.bids, market.asks].map((levels, i) => {
        const level = levels[0]
        return <div key={i}><small>Best {i ? 'ask' : 'bid'}</small>
          <b className={i ? 'sim-down' : 'sim-up'}>{level ? money(level.price) : '—'}</b>
          <small>{level ? `${level.qty} shares` : 'Empty'}</small>
        </div>
      })}
    </div>
    <div className="sim-pair">
      {(['Buy', 'Sell'] as const).map(s => <button type="button" key={s} aria-pressed={side === s}
        onClick={() => {
          if (s === 'Buy' && kind === 'Bracket') setKind('Market')
          setSide(s)
        }}>{s}</button>)}
    </div>
    <div className="sim-pair">
      <label>Order type<select value={kind} onChange={e => {
        setKind(e.target.value as Ticket['kind'])
        setPrice('')
        setLimit('')
      }}>
        <option>Market</option><option>Limit</option><option>Stop</option><option>Stop-limit</option>
        {!buy && <option>Bracket</option>}
      </select></label>
      <label>Quantity<input inputMode="numeric" maxLength={5} value={quantity} onChange={e => setQuantity(e.target.value)} /></label>
    </div>
    {!buy && <div className="sim-row">
      <small>{free} free of {market.shares} owned · Open sells reserve shares.</small>
      <button type="button" disabled={free <= 0}
        onClick={() => setQuantity(String(Math.min(10000, free)))}>Use available shares</button>
    </div>}
    {kind !== 'Market' && <label>{kind === 'Limit' ? 'Limit' : 'Trigger'} price (₹)
      <input inputMode="decimal" maxLength={9} placeholder={(market.mark / 100).toFixed(2)}
        value={price} onChange={e => setPrice(e.target.value)} /></label>}
    {kind === 'Limit' && <div className="sim-pair">
      {[market.bids, market.asks].map((levels, i) => <button key={i} type="button" disabled={!levels.length}
        onClick={() => setPrice((levels[0].price / 100).toFixed(2))}>Use best {i ? 'ask' : 'bid'}</button>)}
    </div>}
    {paired && <label>{kind === 'Bracket' ? 'Target' : 'Limit'} price (₹)
      <input inputMode="decimal" maxLength={9} value={limit} onChange={e => setLimit(e.target.value)} /></label>}
    <p>{kind === 'Market' ? 'Takes visible depth now. Unfilled shares cancel.'
      : kind === 'Limit' ? 'Fills at your limit or better. Remainder stays open.'
      : kind === 'Stop-limit' ? 'Once the mark crosses or touches the trigger, the limit stays active. A gap can leave it unfilled even after triggering.'
      : kind === 'Bracket' ? 'The target sells at its limit or better. The stop sells only what remains at market, disabling the target. Gaps can worsen the price; any unsold shares lose protection.'
      : 'When the mark reaches or crosses your trigger, a market order fires. Gaps can worsen the price.'}</p>
    {buy && <fieldset>
      <legend>Plan each entry</legend>
      <div className="sim-pair">
        <label>Equity risk (%)<input inputMode="decimal" maxLength={5} value={risk} onChange={e => setRisk(e.target.value)} /></label>
        <label>Stop distance (₹)<input inputMode="decimal" maxLength={9} value={distance} onChange={e => setDistance(e.target.value)} /></label>
      </div>
      <p>Planned loss <b>{money(exposure)}</b> / {money(budget)} budget · {ticket.distance ? size : '—'} shares by risk</p>
      <p>Excludes costs and gaps. This does not place a stop. Submit a Sell stop after buying.</p>
    </fieldset>}
    <label>Plan note (optional)<input maxLength={180} value={note} placeholder="What would change your mind?"
      onChange={e => setNote(e.target.value)} /></label>
    {problem ? <p className="sim-down" role="alert">{problem}</p> : preview ?
      <p>Now: {ticket.qty - preview.orders[0].left}/{ticket.qty} shares · {preview.orders[0].status}
        {fills && <> · Avg {money(fills.average)} · {money(Math.abs(preview.cash - account.cash))} net
          {' '}incl. {money(fills.fees)} fees</>}</p> :
      <p>{buy ? 'Buy' : 'Reserve'} {ticket.qty} shares · Mark {buy ? '≥' : '≤'} {money(ticket.price)} →{' '}
        {kind === 'Stop-limit' ? `Limit ${money(ticket.limit!)}` : 'Market'}
        {kind === 'Bracket' && ` · Target ${money(ticket.limit!)} (${money(ticket.qty * ticket.limit!)} gross at target)`}</p>}
    <button className="sim-primary" disabled={!!problem}>Paper {side.toLowerCase()} {market.symbol}</button>
    <div role="status">{account.error || (latest &&
      `#${latest.id} ${latest.symbol} · ${latest.qty - latest.left}/${latest.qty} filled · ${latest.triggered ? 'Triggered · ' : ''}${latest.status}`)}</div>
  </form>
}
