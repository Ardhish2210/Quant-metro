import { useEffect, useState } from 'react'
import { bets, fmt, hedge, kelly, opening, pair, pct, portfolio, quote, random, search, series, sliceOrder, validate } from './models'
import { Plot, Range, Stats } from './visuals'
import './advanced.css'

function SearchResult({ count, seed, lagged }: { count: number; seed: number; lagged: boolean }) {
  const [result, setResult] = useState<ReturnType<typeof search>>()
  useEffect(() => {
    const fallback = () => setResult(search(count, seed, lagged))
    if (typeof Worker === 'undefined') return fallback()
    const worker = new Worker(new URL('./search.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = e => setResult(e.data)
    worker.onerror = fallback
    worker.postMessage([count, seed, lagged])
    return () => worker.terminate()
  }, [count, seed, lagged])
  if (!result) return <p role="status">Testing {count} guessers…</p>
  const { train, later, record, validation, winner } = result
  const rank = later.filter(v => v > later[winner - 1]).length + 1
  return <>
    <Stats data={{ [lagged ? 'Winning lag' : 'Winner']: `#${winner} of ${count}`,
      'Training hits': `${train[winner - 1]}%`, 'Later hits': `${later[winner - 1]}%`, 'Later rank': `${rank} of ${count}` }} />
    <Plot title={`Winning accuracy (%) · up to ${count} attempts`} xValues={record.map((_, i) => (i + 1) * count / record.length)}
      lines={{ Training: record, Later: validation }} />
    <p>{rank === 1 ? 'The winner is still first later on, or tied for first.' : `Later, the best score belonged to a different one: ${Math.max(...later)}%.`}
      {' '}Pure luck gives about 50%. The more you try, the better the luckiest one looks.</p>
  </>
}

function Search({ lagged = false }: { lagged?: boolean }) {
  const [count, setCount] = useState(10)
  const [seed, setSeed] = useState(42)
  return <>
    <p>{lagged ? 'Each setting copies the move from a few days ago and guesses that today will go the same way. Lag 3 copies the move from 3 days ago.' :
      'Every strategy tosses a fair coin to guess up or down. None of them knows anything.'} The lab picks the one with the most right guesses on 200 random moves. Then it tests that same winner on the next 200.</p>
    <div className="adv-controls">
      <label>{lagged ? 'Lag settings' : 'Random strategies'}
        <select value={count} onChange={e => setCount(Number(e.target.value))}>
          {[1, 5, 10, 50, 100, 1000, 10000].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <Range label="Seed" min={1} max={100} value={seed} set={setSeed} />
    </div>
    <SearchResult key={`${seed}-${count}`} count={count} seed={seed} lagged={lagged} />
  </>
}

function Pairs() {
  const [ratio, setRatio] = useState(1)
  const [jump, setJump] = useState(5)
  const [day, setDay] = useState(56)
  const [entry, setEntry] = useState<number>()
  const { a, b, gap, centre, z, crossings } = pair(ratio, jump)
  const i = day - 1
  const side = entry === undefined ? 0 : -Math.sign(z[entry])
  return <>
    <p>The gap is price A minus the ratio times price B. Days 1 to 40 show what is normal: the usual gap and how far it usually strays. On day 56, news moves price A for good. The z-score says how many usual distances the gap is from normal.</p>
    <div className="adv-controls">
      <Range label="Pair ratio" min={.5} max={1.5} step={.01} value={ratio} set={setRatio} disabled={!!side} />
      <Range label="Jump in A" min={-10} max={10} value={jump} set={setJump} disabled={!!side} />
      <Range label="Inspect day" min={entry === undefined ? 1 : entry + 2} max={80} value={day} set={setDay} />
    </div>
    <Plot title="Linked prices (₹) · days 1–80" lines={{ A: a, B: b }} index={i} />
    <Plot title="Distance from centre (₹)" lines={{ Gap: gap, Centre: gap.map(() => centre) }} index={i} />
    <Stats data={{ 'Selected z-score': fmt(z[i]), 'Crossings in 80 days': crossings }} />
    {entry === undefined ? <>
      <button type="button" disabled={day < 41 || day > 78} onClick={() => { setEntry(i); setDay(day + 2) }}>
        {z[i] > 0 ? 'Short' : 'Buy'} gap next day
      </button>
      <p>Pick a day from 41 to 78 and bet that the gap will go back to normal. Then move to later days to see how the bet did. If the link between the two prices breaks, the gap may never come back.</p>
    </> : <>
      <p>You {side > 0 ? 'bought' : 'sold short'} one A against {ratio} B on day {entry + 2}. Gain or loss so far, before costs: ₹{fmt(side * (gap[i] - gap[entry + 1]))}.</p>
      <button type="button" onClick={() => setEntry(undefined)}>Clear trade</button>
    </>}
  </>
}

function Hedge() {
  const [vol, setVol] = useState(20)
  const [days, setDays] = useState([0])
  const history = hedge(days, vol / 100, 42)
  const now = history.at(-1)!
  const day = days.length - 1
  return <>
    <p>You own one call option with a strike of ₹100. It has 30 trading days left. Delta says how much the call moves when the share moves by ₹1. Sell that many shares and small moves cancel out. Every replay uses the same price path, so you can compare fairly.</p>
    <Range label="Annual volatility" value={vol} set={setVol} min={10} max={60} unit="%" />
    <div className="adv-actions">
      <button type="button" className="primary" disabled={day === 30 || !now.net}
        onClick={() => setDays([...days.slice(0, -1), 1])}>Neutralise delta</button>
      <button type="button" disabled={day === 30} onClick={() => setDays([...days, 0])}>Next day</button>
      {[1, 5].map(n => <button key={n} type="button" onClick={() => setDays(series(31, i => Number(i < 30 && i % n === 0)))}>
        Replay {n === 1 ? 'daily' : 'weekly'}</button>)}
      <button type="button" onClick={() => setDays([0])}>Reset</button>
    </div>
    <Stats data={{ 'Day': day, 'Spot': `₹${fmt(now.spot)}`, 'Call delta': fmt(now.call, 3),
      'Shares': fmt(now.shares, 3), 'Net delta': fmt(now.net, 3), 'Hedge trades': now.trades, 'Cost at 5 bp': `₹${fmt(now.turnover * .0005, 3)}` }} />
    <Plot start={0} title="Net delta by day · before and after trading" lines={{ Before: history.map(d => d.before), After: history.map(d => d.net) }} />
    <p>{day === 30 ? 'The option ends today. This is what you held just before it paid out.' :
      `To cancel small moves now, ${now.net > 0 ? 'sell' : 'buy'} ${fmt(Math.abs(now.net), 3)} shares.`} Delta changes as the price and the days change, so the hedge does not stay right.</p>
  </>
}

function Frontier() {
  const [a, setA] = useState(8.2)
  const [b, setB] = useState(8)
  const [rho, setRho] = useState(.9)
  const { mixes, best } = portfolio(a, b, rho)
  const summary = (m: typeof best) => `${m.weight}/${100 - m.weight} · ${fmt(m.mean)}% return · ${fmt(m.risk)}% risk`
  return <>
    <p>Two shares, A and B, are equally jumpy: 18% a year each. Tell the lab how much you expect each to earn. It tries every mix in steps of 1% and picks the best trade-off between return and risk. Its score is the return minus 1.5 times the variance.</p>
    <div className="adv-controls">
      <Range label="Expected A" min={4} max={12} step={.1} unit="%" value={a} set={setA} />
      <Range label="Expected B" min={4} max={12} step={.1} unit="%" value={b} set={setB} />
      <Range label="Correlation" min={-.9} max={.99} step={.01} value={rho} set={setRho} />
    </div>
    <Stats data={{ 'Suggested A/B (%)': summary(best), 'Fixed A/B (%)': summary(mixes[60]) }} />
    <Plot title="Expected return (%) vs annual risk (%) · dot = suggestion"
      xValues={mixes.map(m => m.risk)} index={best.weight} lines={{ Return: mixes.map(m => m.mean) }} />
    <p>Risk goes from {fmt(mixes[50].risk)}% for a half-and-half mix up to 18% for a single share. The more the two shares move together, the less a mix can lower the risk. Now change one guess by 0.1 and watch the suggestion jump.</p>
  </>
}

function Kelly() {
  const [chance, setChance] = useState(60)
  const [odds, setOdds] = useState(1)
  const [fraction, setFraction] = useState(20)
  const [seed, setSeed] = useState(42)
  const optimal = kelly(chance / 100, odds)
  const chosen = bets(chance / 100, odds, fraction / 100, seed)
  const full = bets(chance / 100, odds, optimal, seed)
  return <>
    <p>In each round you bet a part of the money you have at that moment. If you win, you get the win profit for every ₹1 you bet. If you lose, the bet is gone. Kelly is the size that makes money grow fastest in the long run.</p>
    <div className="adv-controls">
      <Range label="Win chance" min={10} max={90} unit="%" value={chance} set={setChance} />
      <Range label="Win profit" min={.5} max={3} step={.1} value={odds} set={setOdds} unit="×" />
      <Range label="Fraction bet" min={0} max={95} value={fraction} set={setFraction} unit="%" />
      <Range label="Seed" min={1} max={100} value={seed} set={setSeed} />
    </div>
    <Stats data={{ 'Full Kelly': pct(optimal), 'Mean per bet': pct(chosen.average), 'Compound per bet': pct(chosen.growth),
      'Worst drawdown': pct(chosen.drop), 'Kelly drawdown': pct(full.drop) }} />
    <Plot start={0} title="Log wealth relative to start · bets 0–100" lines={{ Chosen: chosen.path, Kelly: full.path }} />
    <p>The two growth figures come from the odds. The drawdowns come from this one path of 100 bets. On the chart, below zero means you have less money than you started with.</p>
  </>
}

function Leakage() {
  const [h, setH] = useState(20)
  const [seed, setSeed] = useState(42)
  const { ordinary, purged } = validate(h, seed)
  return <>
    <p>The daily moves here are pure luck, so no model should do better than about 50%. This model guesses by copying the answer from the nearest day it learned from. When two answers share days, copying becomes cheating. Purging removes the days that overlap with the test.</p>
    <div className="adv-controls">
      <Range label="Label length" min={1} max={30} value={h} set={setH} unit=" days" />
      <Range label="Seed" min={1} max={100} value={seed} set={setSeed} />
    </div>
    <Stats data={{ 'Ordinary accuracy': `${fmt(ordinary.accuracy)}%`, 'Purged accuracy': `${fmt(purged.accuracy)}%`,
      'Shared days at one-day lag': h - 1 }} />
    <Plot title="Hit rate (%) · folds 1–6, labels show fold 6" lines={{ Ordinary: ordinary.hits, Purged: purged.hits }} />
    <p>Look at fold 3, which tests days 41 to 60. {h > 1 ? `The answer for day 40 uses days 40 to ${39 + h}. The answer for day 41 uses days 41 to ${40 + h}. They share days, so the model has seen part of the test. Purging removes days ${42 - h} to 40 and 61 to ${59 + h}.` :
      'A one-day answer never shares days with the next one, so nothing is removed.'} Both methods still learn from later dates. For real forecasts, use only past days whose answers are already known.</p>
  </>
}

function Maker() {
  const [half, setHalf] = useState(10)
  const [shift, setShift] = useState(10)
  const [history, setHistory] = useState([opening])
  const book = history.at(-1)!
  function advance() {
    const rng = random(42)
    for (let i = 1; i < history.length; i++) { rng(); rng() }
    const next = quote(book, half / 100, shift / 100, (rng() - .5) * .6, (rng() - .5) * .5)
    setHistory([...history, next])
  }
  return <>
    <p>You are the market maker. You offer to buy one share and to sell one share. A random customer arrives and trades if your price is good enough. Then the middle price, called mid, moves by itself. If you hold too many shares, shift both prices down so that people buy from you.</p>
    <div className="adv-controls">
      <Range label="Half spread" min={1} max={30} value={half} set={setHalf} unit="p" />
      <Range label="Shift both" min={-30} max={30} value={shift} set={setShift} unit="p" />
    </div>
    <Stats data={{ Bid: fmt(book.mid + (shift - half) / 100), 'Mid (₹)': fmt(book.mid), Ask: fmt(book.mid + (shift + half) / 100) }} />
    <div className="adv-actions">
      <button type="button" className="primary" onClick={advance} disabled={history.length > 100}>Quote both sides</button>
      <button type="button" onClick={() => setHistory([opening])}>Replay from start</button>
    </div>
    <p role="status">Round {history.length - 1}/100 · {book.fill}</p>
    <Stats data={{ Shares: book.inventory, 'Stock value': `₹${fmt(book.inventory * book.mid)}`, 'Closed units': book.closed,
      'Realised (avg cost)': `₹${fmt(book.realized)}`, 'Total P&L': `₹${fmt(book.cash + book.inventory * book.mid)}` }} />
    <Plot start={0} title="Inventory (shares) by round" lines={{ Shares: history.map(v => v.inventory) }} />
  </>
}

function Slice() {
  const [size, setSize] = useState(1200)
  const [impact, setImpact] = useState(1)
  const tw = sliceOrder(size, impact, false)
  const vw = sliceOrder(size, impact, true)
  return <>
    <p>You must buy a lot of shares today, in eight slices. TWAP buys the same number each time. VWAP buys more when the market is busy. The bigger your part of the trading, the more you push the price up. That push is called impact.</p>
    <div className="adv-controls">
      <Range label="Parent shares" min={120} max={3600} step={120} value={size} set={setSize} />
      <Range label="Impact rate" min={0} max={3} step={.1} value={impact} set={setImpact} unit=" ₹" />
    </div>
    <Plot title="Shares by interval · 1–8, labels show last slice" lines={{ TWAP: tw.quantities, VWAP: vw.quantities }} />
    <p>Decision ₹100 · Market VWAP ₹{fmt(tw.market, 3)}. A plus number means you paid that much extra per share.</p>
    {[tw, vw].map((order, i) => <div key={i}>
      <h4>{i ? 'VWAP' : 'TWAP'} · ₹ per share</h4>
      <Stats data={{ 'Weighted fill': fmt(order.fill, 3), Impact: fmt(order.impact, 3),
        'vs decision': fmt(order.fill - 100, 3), 'vs market': fmt(order.fill - order.market, 3) }} />
    </div>)}
  </>
}

const labs = { hacking: Search, overfit: () => <Search lagged />, pairs: Pairs, hedge: Hedge,
  frontier: Frontier, kelly: Kelly, leakage: Leakage, maker: Maker, slice: Slice }

export default function Advanced({ id }: { id: keyof typeof labs }) {
  const Lab = labs[id]
  return <div className="adv-lab"><Lab /></div>
}
