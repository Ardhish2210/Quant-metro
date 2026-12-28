import { useState } from 'react'
import { fillSummary, freeShares, money, type Account, type Action, type Order } from './engine'
import type { Market } from './feed'

const tabs = ['Positions', 'Orders', 'Transactions', 'Journal'] as const

function pnl(value: number) {
  return <b className={value > 0 ? 'sim-up' : value < 0 ? 'sim-down' : undefined}>{money(value)}</b>
}

function OrderDetails({ account, order: o }: { account: Account; order: Order }) {
  const summary = fillSummary(account, o)
  return <>
    <div className="sim-row">
      <b>#{o.id} {o.symbol}</b>
      <span className={o.status === 'Open' ? 'sim-up' : undefined}>{o.triggered && 'Triggered · '}{o.status}</span>
    </div>
    {o.side} {o.qty} · {o.kind}
    {o.kind !== 'Market' && ` · ${o.kind === 'Limit' ? 'Limit' : 'Trigger'} ${money(o.price)}`}
    {o.limit !== undefined && ` · ${o.kind === 'Bracket' ? 'Target' : 'Limit'} ${money(o.limit)}`}
    {o.kind === 'Bracket' && o.triggered && ' (target disabled)'}
    {o.status === 'Open' && <div>{o.left} remaining{o.kind === 'Bracket' && ' · linked exits'}</div>}
    {summary && <div>Avg <b>{money(summary.average)}</b> · Fees <b>{money(summary.fees)}</b></div>}
  </>
}

export function Ledger({ account, market, dispatch }: {
  account: Account; market: Market; dispatch: React.Dispatch<Action>
}) {
  const [tab, setTab] = useState<typeof tabs[number]>('Positions')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const note = drafts[market.symbol] ?? ''
  const setNote = (text: string) => setDrafts({ ...drafts, [market.symbol]: text })
  const positions = account.markets.filter(m => m.shares > 0)

  return (
    <section className="sim-card sim-ledger" tabIndex={-1} aria-label="Trading ledger">
      <div className="sim-row">
        <h2>Trading ledger</h2>
        <b>{account.orders.filter(o => o.status === 'Open').length} open orders</b>
      </div>
      <div className="sim-row" role="group" aria-label="Ledger views">
        {tabs.map(name => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 'Transactions' && (
        <small>Slip is the extra cost or lost proceeds across this fill compared with the best quote when matching began. Fees are separate.</small>
      )}
      {tab === 'Journal' && (
        <form onSubmit={event => {
          event.preventDefault()
          if (!note.trim()) return
          dispatch({ type: 'journal', symbol: market.symbol, text: note.trim() })
          setNote('')
        }}>
          <label>
            Note for {market.symbol}
            <textarea rows={2} maxLength={2000} value={note} onChange={event => setNote(event.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical' }} />
          </label>
          <button className="sim-primary" type="submit" disabled={!note.trim()}>Add note</button>
        </form>
      )}
      <ul key={tab} aria-label={tab} tabIndex={0} style={{
        display: 'grid', gap: '0.75rem', padding: 0, listStyle: 'none', maxHeight: '20rem', overflowY: 'auto',
      }}>
        {tab === 'Positions' && (positions.length ? positions.map(m => (
          <li key={m.symbol}>
            <div className="sim-row">
              <b>{m.symbol}</b>
              <span>{m.shares} shares · {freeShares(account, m)} free</span>
            </div>
            <div className="sim-pair">
              <span>Avg <b>{money(m.basis / m.shares)}</b></span>
              <span>Mark <b>{money(m.mark)}</b></span>
            </div>
            Unrealized P&amp;L {pnl(m.mark * m.shares - m.basis)}
          </li>
        )) : <li>No open positions.</li>)}
        {tab === 'Orders' && (account.orders.length ? account.orders.map(o => (
          <li key={o.id}>
            <OrderDetails account={account} order={o} />
            <div className="sim-row">
              <span>Filled <b>{o.qty - o.left}/{o.qty}</b></span>
              {o.status === 'Open' && (
                <button type="button" aria-label={`Cancel order ${o.id} for ${o.symbol}`}
                  onClick={() => dispatch({ type: 'cancel', id: o.id })}>Cancel</button>
              )}
            </div>
            {o.note && <div data-reader-skip>Plan: {o.note}</div>}
          </li>
        )) : <li>No orders yet.</li>)}
        {tab === 'Transactions' && (account.fills.length ? account.fills.map((f, i) => (
          <li key={`${f.id}-${f.tick}-${i}`}>
            <div className="sim-row">
              <b>#{f.id} {f.symbol}</b>
              <span>Tick {f.tick}</span>
            </div>
            {f.side} {f.qty} at <b>{money(f.price)}</b>
            <div className="sim-pair">
              <span>Fee <b>{money(f.fee)}</b></span>
              <span>Slip <b>{money(f.slip)}</b></span>
            </div>
            {f.side === 'Sell' && <div>Realized P&amp;L {pnl(f.pnl)}</div>}
            Cash <b>{money(f.cash)}</b>
          </li>
        )) : <li>No transactions yet.</li>)}
        {tab === 'Journal' && (account.journal.length ? account.journal.map((entry, i) => (
          <li key={`${entry.tick}-${i}`}>
            <div className="sim-row">
              <b>{entry.symbol} · Tick {entry.tick}</b>
              <span>Equity <b>{money(entry.equity)}</b></span>
            </div>
            <div data-reader-skip style={{ whiteSpace: 'pre-wrap' }}>{entry.text}</div>
          </li>
        )) : <li>No notes yet.</li>)}
      </ul>
    </section>
  )
}
