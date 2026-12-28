import { useId, useRef, useState } from 'react'
import Trace from '../../motion/Trace'
import {
  advance, due, encode, initial, key, kinds, money, moods, price, restore, stamp, stats, week,
  type Action, type Order,
} from './replay'
import './desk.css'

const percent = (n: number | null) => n === null ? '—' : `${(100 * n).toFixed(1)}%`
const empty = { book: initial, actions: [] as Action[] }
function load() {
  try {
    const raw = localStorage.getItem(key)
    return { data: raw === null ? empty : restore(raw), blocked: false }
  } catch {
    return { data: empty, blocked: true }
  }
}

function Chart({ tick }: { tick: number }) {
  const id = useId()
  const series = Array.from({ length: 31 }, (_, i) => price(tick - 30 + i))
  const low = Math.min(...series)
  const high = Math.max(...series)
  const y = (p: number) => 160 - 146 * (p - low) / (high - low || 1)
  const line = series.map((p, i) => `${i * 16},${y(p)}`).join(' ')
  return <div className="qd-chart">
    <svg viewBox="-5 0 490 176" role="img" aria-label={`31 quotes from ${money(series[0])} to ${money(price(tick))}. Low ${money(low)}, high ${money(high)}.`}>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".32"/>
          <stop offset="1" stopColor="currentColor" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d="M0 14H480 M0 87H480 M0 160H480 M120 0V176 M240 0V176 M360 0V176" stroke="var(--border)" strokeDasharray="4 5"/>
      <polygon points={`0,176 ${line} 480,176`} fill={`url(#${id})`}/>
      <Trace points={series.map((p, i) => [i * 16, y(p)])} stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/>
      <circle className="qd-tip" cx="480" cy={y(price(tick))} r="5" fill="currentColor"/>
    </svg>
    <div className="qd-bar"><span>31 quotes</span><span>L {money(low)}</span><span>H {money(high)}</span></div>
  </div>
}

function Metrics({ result: r }: { result: ReturnType<typeof stats> }) {
  return <div className="qd-grid">
    <div>Win rate<b>{percent(r.winRate)}</b></div>
    <div>Expectancy<b>{r.expectancy === null ? '—' : money(r.expectancy)}</b></div>
    <div>Max drawdown<b>{percent(r.drawdown)}</b></div>
    <div>Plan adherence<b>{percent(r.adherence)}</b></div>
    <div>Rule breaks<b>{r.breaks}</b></div>
  </div>
}

function terms(o: Order) {
  return `${o.side} ${o.qty} · ${o.kind}${o.stop ? ` · trigger ${money(o.stop)}` : ''}${o.limit ? ` · limit ${money(o.limit)}` : ''}`
}

function Ticket({ qty, send }: { qty?: number; send: (a: Action) => void }) {
  const [kind, setKind] = useState<Order['kind']>('Market')
  const side = qty ? 'Sell' : 'Buy'
  return <form className="qd-card" onSubmit={e => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const value = (name: string) => String(data.get(name) ?? '').trim()
    send({ order: {
      side, kind, qty: qty ?? Number(value('qty')), limit: Math.round(Number(value('limit')) * 100),
      stop: Math.round(Number(value('stop')) * 100), reason: value('reason'), mood: value('mood'), breach: value('breach'),
    } })
  }}>
    <strong>{qty ? 'Close position' : 'Open position'} · {side}</strong>
    <div className="qd-fields">
      <label>Order type<select value={kind} onChange={e => setKind(e.target.value as Order['kind'])}>
        {kinds.map(k => <option key={k}>{k}</option>)}
      </select></label>
      <label>Shares<input required name="qty" type="number" min="1" max="10000" defaultValue={qty ?? 5} readOnly={!!qty}/></label>
      {kind.startsWith('Stop') && <label>Stop ₹<input name="stop" type="number" step=".01" min=".01" required/></label>}
      {kind.includes('imit') && <label>Limit ₹<input name="limit" type="number" step=".01" min=".01" required/></label>}
    </div>
    <small>{{
      Market: 'Trades now, at the price on the screen.',
      Limit: `Trades only at your limit or ${qty ? 'higher' : 'lower'}. It may have to wait.`,
      Stop: `Sleeps until the price reaches the stop or goes ${qty ? 'below' : 'above'} it. Then it trades at the market price.`,
      'Stop-limit': `Sleeps until the price reaches the stop or goes ${qty ? 'below' : 'above'} it. Then it becomes a limit order, which may never trade.`,
    }[kind]}</small>
    <label>Reason<input name="reason" placeholder="Which setup or exit signal?" required maxLength={240}/></label>
    <label>Emotion<select name="mood" required defaultValue="">
      <option value="" disabled>Choose a feeling</option>
      {moods.map(m => <option key={m}>{m}</option>)}
    </select></label>
    <label>Rule break (optional)<input name="breach" placeholder="Blank = followed plan" maxLength={240}/></label>
    <button className="primary" type="submit">Simulate {side.toLowerCase()}</button>
  </form>
}

export default function Desk({ onReview }: { onReview: (followedPlan: boolean) => void }) {
  const [start] = useState(load)
  const [{ book, actions }, setData] = useState(start.data)
  const [unsaved, setUnsaved] = useState(start.blocked)
  const [error, setError] = useState('')
  const [backup, setBackup] = useState('')
  const [revision, setRevision] = useState(0)
  const reviewField = useRef<HTMLInputElement>(null)
  const { tick, position, pending, reviews } = book
  const current = week(tick)
  const result = stats(book, current)
  const total = stats(book)
  const quote = price(tick)
  const change = quote - price(tick - 1)

  function save(data: typeof empty, importing = false) {
    const raw = encode(data.actions)
    if (raw.length > 2000000 || data.actions.length > 50000) throw new Error('Replay full. Export a backup.')
    setData(data)
    setError('')
    try {
      if (!start.blocked || importing || !unsaved) {
        localStorage.setItem(key, raw)
        setUnsaved(false)
      }
    } catch {
      setUnsaved(true)
    }
  }
  function send(action: Action) {
    try {
      save({ book: advance(book, action), actions: [...actions, action] })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the replay.')
      return
    }
    if (typeof action === 'object' && 'review' in action && result.fills.length) {
      onReview(result.breaks === 0)
    }
  }
  function download() {
    try {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([encode(actions)], { type: 'application/json' }))
      link.download = `quant-metro-week-${current}.json`
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      setBackup('Backup download requested.')
    } catch {
      setBackup('Download unavailable. Check browser permissions.')
    }
  }
  async function upload(file: File) {
    try {
      if (file.size > 8000000) throw new Error()
      const data = restore(await file.text())
      if (!window.confirm('Replace this desk and journal with the backup? Export first to keep your current replay.')) return
      save(data, true)
      setRevision(n => n + 1)
      setBackup('Backup loaded.')
    } catch {
      setBackup('Cannot read this backup. Choose a valid v1 desk JSON file. Your replay is unchanged.')
    }
  }

  return <div className="qm-desk">
    <div className="qd-bar">
      <span className="eyebrow">MTR · simulated INR</span>
      <small>Made-up prices · no real orders and no fees</small>
    </div>
    {unsaved && <div role="alert">This browser could not save or read your desk. Your changes will be lost when you close the page, so export a backup first.</div>}
    <div className="qd-main" key={revision}>
      <div className="qd-card">
        <div className="qd-bar">
          <strong key={tick} className={`qd-price ${change > 0 ? 'up' : change < 0 ? 'down' : ''}`}>{money(quote)}</strong>
          <span>{change > 0 ? '+' : ''}{money(change)} last step</span>
        </div>
        <Chart tick={tick}/>
        <div className="qd-bar">
          <strong>{stamp(tick)}</strong>
          {due(book)
            ? <button onClick={() => reviewField.current?.focus()}>Go to review ↓</button>
            : <button onClick={() => send('step')}>Next quote →</button>}
        </div>
        <div className="qd-grid">
          <div>Virtual cash<b>{money(book.cash)}</b></div>
          <div>Equity<b>{money(book.equity[tick])}</b></div>
        </div>
        <small>{position
          ? `Long ${position.qty} at ${money(price(position.tick))} · Open P&L ${money((quote - price(position.tick)) * position.qty)}`
          : 'You hold nothing. You can hold one position at a time, and you sell all of it to get out.'}</small>
        <div role="status">{book.message}</div>
      </div>
      {pending ? <div className="qd-card">
        <strong>{pending.triggered ? 'Triggered · limit working' : 'Working order'}</strong>
        <div>{terms(pending)}</div>
        <small data-reader-skip>{pending.reason} · {pending.mood}</small>
        <button onClick={() => send('cancel')}>Cancel order</button>
      </div> : <Ticket key={book.fills.length} qty={position?.qty} send={send}/>}
    </div>
    {error && <div role="alert">{error}</div>}
    <div className="qd-card">
      <div className="qd-bar"><strong>Weekly review · {current}</strong><small>{result.count} closed · {result.fills.length} fills</small></div>
      <Metrics result={result}/>
      <small>Win rate and expectancy use closed trades. Drawdown is the biggest fall from a high point to a low point. Plan adherence is the share of trades where you broke no rule.</small>
      {due(book) ? <form key={revision} onSubmit={e => {
        e.preventDefault()
        send({ review: reviewField.current!.value.trim() })
      }}>
        <label>One habit to keep or change next week<input ref={reviewField} required maxLength={240}/></label>
        <small>Open positions and waiting orders stay with you on Monday. {result.fills.length ? 'You earn points for this review, never for profit.' : 'You made no trades this week, so this review earns no points.'}</small>
        <button className="primary">Save review &amp; start next week</button>
      </form> : <small>Each day has two prices. Your weekly review opens on Friday afternoon.</small>}
    </div>
    <details className="qd-card">
      <summary>Trade journal · {book.fills.length} snapshots</summary>
      {!book.fills.length && <small>Every trade saves your notes and a small chart here.</small>}
      {book.fills.map((f, i) => <details key={i}>
        <summary>{stamp(f.tick)} · {f.side} {f.qty} at {money(price(f.tick))}{f.pnl !== null && ` · P&L ${money(f.pnl)}`}</summary>
        <small>{terms(f)}</small>
        <div data-reader-skip>{f.reason} · {f.mood}</div>
        <div data-reader-skip>{f.breach ? `Rule break: ${f.breach}` : 'Followed plan'}</div>
        <Chart tick={f.tick}/>
      </details>).reverse()}
    </details>
    <div className="qd-card">
      <strong>Practice log · {reviews.length} weeks · {total.count} closed trades</strong>
      <small>Aim for 30 to 60 trades or more over 8 to 12 weeks. Do not force a trade just to reach the number. Look for plan adherence above 90%, a positive expectancy and calm feelings.</small>
      <div>Overall · {percent(total.adherence)} adherence · {total.expectancy === null ? '—' : money(total.expectancy)} expectancy</div>
      {reviews.map((note, i) => <details key={i}>
        <summary data-reader-skip>Week {i + 1} · {note}</summary>
        <Metrics result={stats(book, i + 1)}/>
      </details>).reverse()}
    </div>
    <div className="qd-bar">
      <small>Saved only in this browser. A backup includes your journal notes.</small>
      <button onClick={download}>Export backup</button>
      <label>Import backup<input type="file" accept=".json,application/json" onChange={e => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (file) void upload(file)
      }}/></label>
    </div>
    <div role="status">{backup}</div>
  </div>
}
