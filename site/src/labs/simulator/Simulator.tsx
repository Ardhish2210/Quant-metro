import { useEffect, useLayoutEffect, useState } from 'react'
import { useStore } from 'zustand'
import { Link } from 'react-router'
import { lessonPath } from '../../../content/course'
import { attachPractice } from '../../buff/practice'
import { capital, equity, money } from './engine'
import { scenarios, type Scenario } from './feed'
import { createSession } from './session'
import { snapshot } from './snapshot'
import { Ledger } from './Ledger'
import { MarketView } from './MarketView'
import { OrderTicket } from './OrderTicket'
import { SessionReview } from './SessionReview'
import './simulator.css'

export default function Simulator() {
  const [store] = useState(createSession)
  const { account, dispatch, warning } = useStore(store)
  const [playing, play] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [index, select] = useState(0)
  const [session, setSession] = useState(0)
  const market = account.markets[index]
  const value = equity(account)
  const net = value - capital
  useLayoutEffect(() => attachPractice(() => {
    play(false)
    return snapshot(store.getState().account)
  }), [store])
  useEffect(() => {
    if (!playing) return
    const pauseHidden = () => { if (document.hidden) play(false) }
    document.addEventListener('visibilitychange', pauseHidden)
    const timer = window.setInterval(() => {
      if (!document.hidden) dispatch({ type: 'tick' })
    }, 1000 / speed)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', pauseHidden)
    }
  }, [dispatch, playing, speed])

  function reset(scenario: Scenario) {
    if ((warning || account.tick || account.serial || account.journal.length) &&
      !window.confirm(`Start ${scenario} from scratch? This clears all positions, orders and journal entries.`)) return
    play(false)
    dispatch({ type: 'reset', scenario })
    setSession(s => s + 1)
  }

  return <div className="qm-sim sim-stack">
    <header className="sim-row sim-heading">
      <div>
        <strong className="sim-up">SYNTHETIC FEED · PAPER ONLY</strong>
        <h1>Trading terminal</h1>
        <p>Start with ₹1,00,000 in virtual cash. No exchange feed, broker connection or real orders.</p>
      </div>
      <button onClick={() => window.dispatchEvent(new CustomEvent('quant-metro:ask-buff', {
        detail: { question: account.serial ? 'Review my last order' : 'What should I practice next?' },
      }))}>{account.serial ? 'Review order with Buff' : 'Practice with Buff'}</button>
    </header>
    <div className="sim-card sim-row sim-playback" data-playing={playing || undefined}>
      <div className="sim-row">
        <b>{playing ? 'Playing' : 'Paused'} · T{account.tick}</b>
        <button className="sim-primary" onClick={() => play(!playing)}>{playing ? 'Pause' : 'Play'}</button>
        <button disabled={playing} onClick={() => dispatch({ type: 'tick' })}>Step</button>
        <select aria-label="Playback speed" value={speed} onChange={e => setSpeed(Number(e.target.value))}>
          {[0.5, 1, 2, 4].map(n => <option key={n} value={n}>{n}×</option>)}
        </select>
      </div>
      <div className="sim-row">
        <label>Scenario <select value={account.scenario} onChange={e => reset(e.target.value as Scenario)}>
          {scenarios.map(s => <option key={s}>{s}</option>)}
        </select></label>
        <button onClick={() => reset(account.scenario)}>Reset</button>
      </div>
    </div>
    {warning && <p role="alert" className="sim-down">{warning}</p>}
    <p>{!warning && 'Saved in this tab until closed. '}Pauses when hidden, away or asking Buff.{' '}
      {account.scenario === 'Gap shock' ? 'First gap at T12, then every 36 ticks. Watch stop prices.'
        : account.scenario === 'Volatile' ? 'Thin depth and wider spreads. Watch partial fills.'
          : 'Range practice: compare a resting limit with a market order.'}</p>
    <dl className="sim-stats" aria-label="Practice account">
      {Object.entries({ Equity: value, Cash: account.cash, 'Net P&L': net, Realized: account.realized,
        Unrealized: net - account.realized, Fees: account.fees }).map(([key, amount]) =>
        <div key={key}><dt>{key}</dt><dd className={amount < 0 ? 'sim-down' : ''}>{money(amount)}</dd></div>)}
      <div><dt>Drawdown</dt><dd>{(100 * (1 - value / account.peak)).toFixed(3)}%</dd></div>
    </dl>
    <nav className="sim-jump" aria-label="Trading tools">
      {[['Chart', '.qm-chart'], ['Order ticket', '.sim-ticket'], ['Market depth', '.sim-depth'],
        ['Trading ledger', '.sim-ledger'], ['Session review', '.sim-review']].map(([name, selector]) =>
        <button key={name} type="button" onClick={() => {
          const element = document.querySelector<HTMLElement>(`.qm-sim ${selector}`)
          element?.focus({ preventScroll: true })
          element?.scrollIntoView({ block: 'start' })
        }}>{name}</button>)}
    </nav>
    <div className="sim-work" key={`work-${session}`}>
      <MarketView account={account} market={market} select={select} />
      <div className="sim-stack">
        <OrderTicket key={market.symbol} account={account} market={market} dispatch={dispatch} />
        <div className="sim-card sim-coach">
          <span className="eyebrow">Read the fill</span>
          <p>Compare the price you expected with your actual average. Which part of the cost came from the spread, the depth and the fees?</p>
          <Link to="/learn/trading-costs">Study trading costs →</Link>
        </div>
      </div>
    </div>
    <Ledger key={`ledger-${session}`} account={account} market={market} dispatch={dispatch} />
    <SessionReview account={account} />
    <details className="sim-card">
      <summary>How orders, fees and risk work</summary>
      <p>1× = one tick per second. Each tick refreshes external depth, then checks open orders oldest first.
        No matching between your orders. Paused trades use the frozen book. Buy orders share cash, not reserved funds:
        an unaffordable remainder cancels at execution.</p>
      <p>Fees are 0.1% per fill rounded up to a paisa. Average cost includes entry fees; exits deduct sell fees.
        Unrealized P&amp;L uses the mark, not a guaranteed exit. Drawdown measures the fall from peak equity.
        The risk check applies per buy, not across positions.</p>
      <p>Stops use the mark. A stop-limit becomes a resting limit. A sell bracket links a target limit
        and a stop to the same shares. Once the stop fires, the target switches off. If the book runs out,
        you may still own unsold shares with no active stop.</p>
      <p>These are repeatable scenarios, not forecasts. The mark is generated independently of your orders.
        There is no queue simulator, borrowing, shorting or exchange-specific taxation.</p>
      <p>History keeps the latest 100 orders plus older open orders, 300 fills and 100 notes. Totals cover the full session.</p>
    </details>
    <nav className="sim-row" aria-label="Practice lessons">
      {Object.entries({ 'order-types': 'Order types', 'position-sizing': 'Position sizing',
        'drawdown-recovery': 'Drawdown recovery', 'trade-journal': 'Trade journal' }).map(([id, title]) =>
        <Link key={id} to={lessonPath({ id })}>{title} →</Link>)}
    </nav>
  </div>
}
