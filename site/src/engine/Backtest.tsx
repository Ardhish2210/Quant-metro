import { useEffect, useState } from 'react'
import type { BuildId } from '../../content/model'
import { ratePeriod, rateSource } from '../../content/rates'
import PythonCell from '../components/PythonCell'
import { regimes } from './data'
import Equity from './Equity'
import type { Reply, Request, Result } from './run'
import './backtest.css'

const names = {
  ma: 'Moving averages', rsi: 'RSI(2)', high: '52-week high',
  donchian: 'Donchian breakout', pairs: 'Pairs trading',
}
const rules = {
  ma: 'Hold the share while the average of the last 20 closes is above the average of the last 50. Otherwise stay in cash.',
  rsi: 'Buy when the two-day RSI falls below 10. Sell when it goes above 70. This RSI uses Wilder’s smoothing.',
  high: 'Hold the share while its close is at least 95% of the highest close in the last 252 days, counting today.',
  donchian: 'Buy when the close is above the highest price of the previous 20 days. Sell when the close is below the lowest price of the previous 10 days. Also sell when it falls to your entry price minus two ATRs, or lower. That line is set on the signal day with Wilder’s ATR(14) and never moves. The price can jump past it.',
  pairs: 'Two shares, A and B, are assumed to move together. The lab does not check this. Each day it compares log(A/B) with its average over the last 60 days. The z-score says how many standard deviations away it is. At +2 or more, sell A short and buy B. At −2 or less, do the opposite. Close both when the z-score reaches or crosses zero. Put the same money in each side.',
}
const pct = (v: number | null) => v === null ? '—' : `${(100 * v).toFixed(1)}%`

function Results({ result, label }: { result: Result; label: string }) {
  const { train, test, trades, side } = result
  const [python, setPython] = useState(false)
  return <>
    <Equity result={result} label={label} />
    <table>
      <thead><tr><th>Sample</th><th>In (70%)</th><th>Out (30%)</th></tr></thead>
      <tbody>
        <tr><th>Net return</th><td>{pct(train.net)}</td><td>{pct(test.net)}</td></tr>
        <tr><th>Buy &amp; hold</th><td>{pct(train.benchmark)}</td><td>{pct(test.benchmark)}</td></tr>
        <tr><th>Worst drop</th><td>{pct(train.drawdown)}</td><td>{pct(test.drawdown)}</td></tr>
        <tr><th>Closed trades</th><td>{train.count}</td><td>{test.count}</td></tr>
        <tr><th>Win rate</th><td>{pct(train.winRate)}</td><td>{pct(test.winRate)}</td></tr>
      </tbody>
    </table>
    {Math.min(train.count, test.count) < 10 && <strong className="bt-warning">One of the two periods has fewer than 10 trades. That is too few to judge.</strong>}
    <p className="muted">“In” is the first 70% of the days, which you may study. “Out” is the last 30%, which you should look at only once. A trade that is open at the split simply goes on. It counts in the period where it closes. {side ? 'One trade is still open and is valued at the last close.' : 'No trade is open at the end.'}</p>
    {trades.length > 0 && <details><summary>Closed trades ({trades.length})</summary>
      <div className="bt-log" tabIndex={0} role="region" aria-label="Trade history">
        <table><thead><tr><th>Side A</th><th>Day in</th><th>Day out</th><th>Net</th></tr></thead>
          <tbody>{trades.map(t => <tr key={t.entry}>
            <th>{t.side > 0 ? 'Long' : 'Short'}</th><td>{t.entry + 1}</td><td>{t.exit + 1}</td><td>{pct(t.profit)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </details>}
    <details onToggle={e => setPython(e.currentTarget.open)}>
      <summary>Reproduce this run in Python</summary>
      {python && <PythonCell code={result.code} />}
    </details>
  </>
}

function Lab({ initial }: { initial: BuildId }) {
  const [input, setInput] = useState<Request>({
    build: initial, source: initial === 'pairs' ? 'linked' : 'mixed', seed: 42, fee: 5, slip: 3, file: null,
  })
  const { source, file, build } = input
  const [reply, setReply] = useState<Reply>()
  const update = (changes: Partial<Request>) => {
    setReply(undefined)
    setInput({ ...input, ...changes })
  }
  useEffect(() => {
    if (input.source === 'csv' && !input.file) return
    const worker = new Worker(new URL('./backtest.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }: MessageEvent<Reply>) => setReply(data)
    worker.onerror = () => setReply({ error: 'Backtest worker unavailable. Please reload.' })
    worker.postMessage(input)
    return () => worker.terminate()
  }, [input])
  const ecb = build !== 'pairs' && build !== 'donchian'
  const label = source === 'csv' ? 'Your CSV' : source === 'ecb' ? 'Real ECB rates' : `Simulated · ${regimes[source]}`
  return <section className="bt-lab" aria-label="Backtest lab">
    <div className="bt-fields">
      <label>Strategy<select value={build} onChange={e => {
        const next = e.target.value as BuildId
        update({ build: next, source: source === 'csv' ? source : next === 'pairs' ? 'linked' :
          source === 'linked' || (source === 'ecb' && next === 'donchian') ? 'mixed' : source })
      }}>{Object.entries(names).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label>Daily data<select value={source} onChange={e => update({ source: e.target.value as Request['source'], file: null })}>
        {Object.entries(regimes).filter(([id]) => build === 'pairs' ? id === 'linked' : id !== 'linked')
          .map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        {ecb && <option value="ecb">ECB · USD per EUR</option>}
        <option value="csv">My CSV</option>
      </select></label>
    </div>
    <p>{rules[build]}</p>
    {source === 'ecb' && <p><a href={rateSource}>European Central Bank</a> · {ratePeriod}. Unchanged USD per EUR reference rates, not executable quotes.</p>}
    {source === 'csv' && <>
      <p>Local only · Up to 10,000 rows, oldest first. Headers: {build === 'pairs' ? 'close,close2 (optional open,open2)' : build === 'donchian' ? 'open,high,low,close' : 'close (optional open)'}. Optional date: YYYY-MM-DD.</p>
      <label>Daily CSV<input type="file" accept=".csv,text/csv" onChange={e => update({ file: e.target.files?.[0] ?? null })} /></label>
    </>}
    <div className="bt-fields">
      {(['fee', 'slip', 'seed'] as const).map(key => {
        if (key === 'seed' && (source === 'csv' || source === 'ecb')) return null
        const max = key === 'seed' ? 999999 : 500
        return <label key={key}>{key === 'fee' ? 'Fees (bp)' : key === 'slip' ? 'Slippage (bp)' : 'Seed'}
          <input type="number" min="0" max={max} value={input[key]}
            onChange={e => update({ [key]: Math.min(max, Math.max(0, Math.round(+e.target.value))) })} />
        </label>
      })}
    </div>
    <p className="muted">1 bp is 0.01% of the money in each trade. The rule decides after the close and trades at the next open. If the data has no opening prices, it uses the next day’s price. “Buy and hold” buys share A on day 1 and does nothing else. Interest, dividends and borrowing costs are left out.</p>
    {source === 'csv' && !file ? null : !reply ? <p role="status">Running…</p> :
      'error' in reply ? <p role="alert">{reply.error}</p> : <Results result={reply} label={label} />}
  </section>
}

export default function Backtest({ build = 'ma' }: { build?: BuildId }) {
  return <Lab key={build} initial={build} />
}
