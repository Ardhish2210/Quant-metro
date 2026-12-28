import { useState } from 'react'
import { rates, ratePeriod } from '../../../content/rates.ts'
import { seeded } from './math'
import { burst } from '../../motion/burst'
import { Plot } from './ui'
import { useFields } from './fields'

export function Candle() {
  const [v, field, set] = useFields({ Open: 98, High: 114, Low: 90, Close: 104, Resistance: 108 })
  const { Open, High, Low, Close, Resistance } = v
  const limits = {
    Open: [Low, High], High: [Math.max(Open,Close),120], Low: [80,Math.min(Open,Close)],
    Close: [Low, High], Resistance: [80,120],
  }
  const keys = Object.keys(limits) as (keyof typeof v)[]
  const y = (n: number) => 220 - (n-80)*5
  return <>
    <p>Drag the round handles or move the sliders. The high can never go below the body, and the low can never go above it.</p>
    <div className="il-pair">
      <figure>
        <svg className="il-candle" viewBox="0 0 300 240" role="img" aria-label={`Open ${Open}, high ${High}, low ${Low}, close ${Close}, resistance ${Resistance}`}>
          <path d={`M120 ${y(High)}V${y(Low)}`} stroke="currentColor" strokeWidth="3"/>
          <rect x="91" width="58" y={y(Math.max(Open,Close))} height={Math.max(2,5*Math.abs(Open-Close))}
            fill={Close >= Open ? 'var(--blue)' : 'var(--orange)'}/>
          {keys.map((key,i) => {
            const x = [24,82,158,216,276][i]
            const [min,max] = limits[key]
            return <g key={key} transform={`translate(0 ${y(v[key])})`}>
              <path d={i === 4 ? 'M0 0H300' : `M120 0H${x}`} stroke={i === 4 ? 'var(--accent)' : 'currentColor'} strokeDasharray="4 3"/>
              <circle cx={x} r={19} fill="var(--panel)" stroke="var(--accent)"
                onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)}
                onPointerMove={e => {
                  const dot = e.currentTarget
                  if (!dot.hasPointerCapture(e.pointerId)) return
                  const point = new DOMPoint(e.clientX,e.clientY).matrixTransform(dot.ownerSVGElement!.getScreenCTM()!.inverse())
                  set({ ...v, [key]: Math.min(max, Math.max(min, Math.round(124-point.y/5))) })
                }}/>
              <text x={x} y={6} textAnchor="middle" fill="currentColor" pointerEvents="none">{key[0]}</text>
            </g>
          })}
        </svg>
      </figure>
      <div>{keys.map(key => <div key={key}>{field(key,key,limits[key][0],limits[key][1])}</div>)}</div>
    </div>
    <p role="status">{Close === Open ? 'Doji' : Close > Open ? 'Up' : 'Down'} · body {Math.abs(Open-Close)} · range {High-Low}.
      {' '}<b>{Close > Resistance ? '1 · Close breakout' : High > Resistance ? '0 · Wick only' : '0 · No break'}</b> (close − resistance = {Close-Resistance}).</p>
  </>
}

function prices() {
  const random = seeded(84)
  let close = 100
  return Array.from({ length: 200 }, (_, i) => {
    const prior = close
    close += (random()-.49)*3 + (i === 150 ? -10 : 0)
    const high = close + random(), low = close - random()
    return { close, change: close-prior, tr: Math.max(high,prior)-Math.min(low,prior) }
  })
}
const candles = prices()
// A separate generator, so that adding volume leaves the prices unchanged.
const busy = seeded(7)
const traded = candles.map(c => Math.round(300 + 500*busy() + 260*Math.abs(c.change))).slice(100)
function averagePaid() {
  let money = 0, shares = 0
  return candles.slice(100).map(({ close }, i) => (money += close*traded[i]) / (shares += traded[i]))
}
const vwap = averagePaid()
const closes = candles.map(c => c.close)
function ema(values: number[], period: number) {
  let mean = values[0]
  return values.map(value => mean += 2*(value-mean)/(period+1))
}
const slow = ema(closes,26)
const macd = ema(closes,12).map((v,i) => v-slow[i])
const signal = ema(macd,9)

export function Indicators() {
  const [show, toggle] = useState(false)
  const [{ ma, width, rsi, atr, bar }, field] = useFields({ ma: 20, width: 2, rsi: 14, atr: 14, bar: 51 })
  const visible = closes.slice(100)
  const stats = visible.map((_,i) => {
    const end = 101+i
    const window = closes.slice(end-ma,end)
    const mean = window.reduce((s,x) => s+x,0)/ma
    const spread = width*Math.sqrt(window.reduce((s,x) => s+(x-mean)**2,0)/ma)
    const changes = candles.slice(end-rsi,end).map(c => c.change)
    const gain = changes.reduce((s,x) => s+Math.max(0,x),0)
    const move = changes.reduce((s,x) => s+Math.abs(x),0)
    const range = candles.slice(end-atr,end).reduce((s,c) => s+c.tr,0)/atr
    return { mean, upper: mean+spread, lower: mean-spread, rsi: move ? 100*gain/move : 50, range }
  })
  const cursor = { at: bar-1, axis: `Bars 1 → 100 · reading at ${bar}` }
  return <>
    <p>Look at the price first and say what you see. Then show the indicators. A bar is one step in time. The prices never change, only the way you measure them.</p>
    <button aria-pressed={show} onClick={() => toggle(!show)}>{show ? 'Hide' : 'Show'} indicators</button>
    <div className="il-fields">
      {field('bar','Inspect bar',1,100)}
      {show && <>
        {field('ma','SMA / band window',2,60)}
        {field('width','Band width (σ)',.5,4,.25)}
        {field('rsi','RSI window',2,40)}
        {field('atr','ATR window',2,40)}
      </>}
    </div>
    <Plot {...cursor} title="Price" series={show ? [
      ['Close',visible],['SMA',stats.map(s => s.mean)],['Upper',stats.map(s => s.upper)],['Lower',stats.map(s => s.lower)],
    ] : [['Close',visible]]}/>
    {show && <>
      <div className="il-pair">
        <Plot {...cursor} title="Close and VWAP since bar 1" series={[['Close',visible],['VWAP',vwap]]}/>
        <Plot {...cursor} title="Volume · shares traded" bounds={[0,Math.max(...traded)]} series={[['Volume',traded]]}/>
        <Plot {...cursor} title="Momentum · EMA 12 minus 26" series={[['MACD',macd.slice(100)],['Signal (9)',signal.slice(100)]]}/>
        <Plot {...cursor} title="Relative strength · 0–100" bounds={[0,100]} series={[['RSI',stats.map(s => s.rsi)]]}/>
        <Plot {...cursor} title="Average true range" series={[['ATR',stats.map(s => s.range)]]}/>
      </div>
      <small>RSI and ATR use plain averages here, so your own app may show slightly different numbers. The VWAP uses each bar’s close and its volume.</small>
    </>}
  </>
}

function challenge(seed: number) {
  const random = seeded(seed)
  const start = Math.floor(random()*(rates.length-59))
  const real = rates.slice(start,start+60).map(v => v/rates[start]*100)
  const walk = [100]
  for (let i=1; i<60; i++) {
    const j = 1+Math.floor(random()*(rates.length-1))
    walk.push(walk[i-1]*rates[j]/rates[j-1])
  }
  const answer = random() < .5 ? 'A' : 'B'
  return { answer, charts: answer === 'A' ? [real,walk] : [walk,real], start }
}

export function Random() {
  const [seed] = useState(() => Math.floor(Math.random()*2**32))
  const [round, next] = useState(0)
  const [reason, note] = useState('')
  const [log, record] = useState<{ guess: string, answer: string, reason: string }[]>([])
  const { charts, answer, start } = challenge(seed + round*7919)
  const revealed = log.length > round
  return <>
    <p>One chart shows 60 real days of the euro against the US dollar, from the European Central Bank ({ratePeriod}). The other is made by picking real one-day changes at random. Both start at 100. Can you tell which is which?</p>
    <div className="il-pair">{charts.map((a,i) => <Plot key={i} title={`Chart ${i ? 'B' : 'A'}`} axis="Observation 1 → 60" series={[['End',a]]}/>)}</div>
    {!revealed ? <>
      <label>What feature guides your guess?<input value={reason} onChange={e => note(e.target.value)} maxLength={200}/></label>
      <div className="il-key">{['A','B'].map(guess => <button key={guess} disabled={!reason.trim()}
        onClick={event => {
          record([...log,{ guess, answer, reason }])
          if (guess === answer) burst(event.currentTarget, 14)
        }}>{guess} is real</button>)}</div>
    </> : <>
      <p role="status">{log[round].guess === answer ? 'Correct.' : 'Not this time.'} Chart {answer} is real (rows {start+1}–{start+60} of the data). Could your clue also appear by chance?</p>
      <button onClick={() => { next(round+1); note('') }}>Next pair</button>
    </>}
    {log.length > 0 && <>
      <b>{log.filter(r => r.answer === r.guess).length}/{log.length} correct</b>
      <ol data-reader-skip>{log.map((r,i) => <li key={i}>Picked {r.guess}, real {r.answer} · {r.reason}</li>)}</ol>
    </>}
  </>
}
