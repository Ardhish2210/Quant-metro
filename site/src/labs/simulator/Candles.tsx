import { useState, type PointerEvent } from 'react'
import { candles, studies } from './indicators'
import './charts.css'

const rupees = (paise: number) => (paise / 100).toFixed(2)

export function Candles({ prices, tick, cost }: { prices: number[]; tick: number; cost?: number }) {
  const [size, setSize] = useState(4)
  const [period, setPeriod] = useState(10)
  const [average, setAverage] = useState(true)
  const [bands, setBands] = useState(true)
  const [showCost, setShowCost] = useState(false)
  const [hover, setHover] = useState<number>()
  const [pinned, setPinned] = useState<number>()
  const bars = candles(prices, tick, size)
  const data = studies(bars, period)
  const last = bars.length - 1
  const clamp = (i: number) => Math.max(0, Math.min(last, i))
  const selected = hover ?? pinned
  const index = selected === undefined ? last : clamp((selected - bars[0].start) / size)
  const bar = bars[index]
  const closed = bar.complete ? index : index - 1
  const reading = data[closed]
  const momentum = reading?.momentum
  const range = `Tick ${bar.start}${bar.count > 1 ? `–${bar.start + bar.count - 1}` : ''}`
  const status = bar.complete ? 'Closed' : 'Forming'
  const values = { Open: bar.open, High: bar.high, Low: bar.low, Close: bar.close }
  const fields = Object.entries(values)

  const extent = bars.flatMap(b => [b.low, b.high])
  if (bands) for (const d of data) if (d) extent.push(d.lower, d.upper)
  if (showCost && cost !== undefined) extent.push(cost)
  const min = Math.min(...extent)
  const max = Math.max(...extent)
  const step = Math.max(1, Math.ceil((max - min) / 4))
  const mid = Math.round((min + max) / 2)
  const y = (price: number) => 108 - (price - mid) * 48 / step
  const x = (i: number) => `${100 * i / bars.length}%`
  const points = (field: 'sma' | 'upper' | 'lower') => data.flatMap((d, i) =>
    d ? [`${i + .5},${y(d[field])}`] : [])
  const upper = points('upper')
  const lower = points('lower')

  function choose(i: number) {
    setHover(undefined)
    setPinned(i >= last ? undefined : bars[clamp(i)].start)
  }

  function inspect(event: PointerEvent<SVGSVGElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const i = clamp(Math.floor((event.clientX - left) * bars.length / width))
    if (event.type === 'pointerdown' || event.buttons) choose(i)
    else if (event.pointerType === 'mouse') setHover(bars[i].start)
  }

  return (
    <div className="qm-chart" tabIndex={-1}>
      <div className="sim-row">
        <label>Ticks per candle <select value={size} onChange={e => {
          setSize(Number(e.target.value))
          choose(last)
        }}>
          {[2, 4, 8].map(n => <option key={n}>{n}</option>)}
        </select></label>
        <label>Indicator window <select value={period} onChange={e => setPeriod(Number(e.target.value))}>
          {[5, 10, 14].map(n => <option key={n} value={n}>{n} bars</option>)}
        </select></label>
      </div>
      <div className="qc-tools">
        <button aria-pressed={average} onClick={() => setAverage(!average)}>SMA</button>
        <button className="qc-bands" aria-pressed={bands} onClick={() => setBands(!bands)}>Bollinger bands</button>
        {cost !== undefined && <button className="qc-cost" aria-pressed={showCost}
          onClick={() => setShowCost(!showCost)}>Average cost ₹{rupees(cost)}</button>}
      </div>
      <div className="sim-row">
        <b>{range} · {status} {bar.count}/{size}</b>
        <span>Price · ₹</span>
      </div>
      <div className="qc-quotes">
        {fields.map(([name, value]) => (
          <span key={name}>{name} <b>{rupees(value)}</b></span>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 8 }}>
        <svg width="100%" height="216" role="slider" tabIndex={0}
          aria-label="Inspect candle" aria-valuemin={1} aria-valuemax={bars.length}
          aria-valuenow={index + 1}
          aria-valuetext={`${range}, ${status}, rupees, ${fields.map(([k, v]) => `${k} ${rupees(v)}`).join(', ')}`}
          style={{ cursor: 'crosshair', touchAction: 'pan-y', outlineColor: 'var(--cyan)' }}
          onPointerDown={inspect} onPointerMove={inspect} onPointerLeave={() => setHover(undefined)}
          onKeyDown={event => {
            let next = index
            switch (event.key) {
              case 'ArrowLeft': case 'ArrowDown': next--; break
              case 'ArrowRight': case 'ArrowUp': next++; break
              case 'Home': next = 0; break
              case 'End': case 'Escape': next = last; break
              default: return
            }
            event.preventDefault()
            choose(next)
          }}
        >
          {[12, 60, 108, 156, 204].map(row => (
            <line key={row} x2="100%" y1={row} y2={row} stroke="var(--border)" />
          ))}
          <svg width="100%" height="216" viewBox={`0 0 ${bars.length} 216`} preserveAspectRatio="none" fill="none">
            {bands && <>
              <polygon points={[...upper, ...lower.slice().reverse()].join(' ')} fill="var(--violet)" opacity=".09" />
              {[upper, lower].map((line, i) => <polyline key={i} points={line.join(' ')}
                stroke="var(--violet)" strokeDasharray="4 2" vectorEffect="non-scaling-stroke" />)}
            </>}
            {average && <polyline points={points('sma').join(' ')} stroke="var(--cyan)" strokeWidth="2"
              vectorEffect="non-scaling-stroke" />}
          </svg>
          {showCost && cost !== undefined && <line x2="100%" y1={y(cost)} y2={y(cost)}
            stroke="var(--text)" strokeDasharray="9 4" strokeWidth="2" />}
          {!bars[last].complete && <rect x={x(last)} width={x(1)} height="100%"
            fill="var(--violet)" fillOpacity=".16" stroke="var(--violet)" strokeDasharray="3 3" />}
          <rect x={x(index)} width={x(1)} height="100%" fill="var(--cyan)" opacity=".12" />
          <line x2="100%" y1={y(bar.close)} y2={y(bar.close)} stroke="var(--cyan)" strokeDasharray="3 3" />
          {bars.map(({ start, open, high, low, close }, i) => {
            const color = close === open ? 'var(--text)' : close > open ? 'var(--blue)' : 'var(--orange)'
            const height = Math.max(1.5, Math.abs(y(open) - y(close)))
            return (
              <g key={start}>
                <line x1={x(i + .5)} x2={x(i + .5)} y1={y(high)} y2={y(low)} stroke={color} />
                <rect x={x(i + .18)} width={x(.64)} y={(y(open) + y(close) - height) / 2}
                  height={height} fill={open < close ? 'var(--panel)' : color} stroke={color} />
              </g>
            )
          })}
        </svg>
        <div style={{ display: 'grid', alignContent: 'space-between', textAlign: 'right', lineHeight: '24px' }}>
          {[2, 1, 0, -1, -2].map(n => <span key={n}>{rupees(mid + n * step)}</span>)}
        </div>
      </div>
      <div className="qc-analysis">
        <div className="sim-row">
          <span>T{bars[0].start}</span>
          <div className="qc-tools">
            <button aria-label="Previous candle" disabled={!index} onClick={() => choose(index - 1)}>←</button>
            <button onClick={() => choose(last)}>Latest</button>
            <button aria-label="Next candle" disabled={index === last} onClick={() => choose(index + 1)}>→</button>
          </div>
          <span>T{tick}{!bars[last].complete && ' · Forming'}</span>
        </div>
        <p>Hover, tap or use arrow keys. Hollow candles rose; filled candles fell or stayed flat. Negative ticks are pre-session.</p>
        <div className="qc-panel">
          <div className="sim-row">
            <strong>{period} closed bars</strong>
            <span>Through tick {bars[closed].start + size - 1}</span>
          </div>
          {!bar.complete && <p>The outlined candle is still forming. Measurements stop at the previous close.</p>}
          {reading && <div className="sim-row">
            {average && <span>SMA <b>₹{rupees(reading.sma)}</b></span>}
            {bands && <span>Bands <b>₹{rupees(reading.lower)} – ₹{rupees(reading.upper)}</b></span>}
          </div>}
          {momentum ? <div className="qc-studies">
            <div>
              <b>RSI · {momentum.rsi.toFixed(1)} / 100</b>
              <div className="qc-meter"><div style={{ width: `${momentum.rsi}%` }} /></div>
              <p>{momentum.rsi === 50 ? 'Gains and losses balanced.' : momentum.rsi > 50
                ? 'Gains outweighed losses.' : 'Losses outweighed gains.'} RSI measures the upward share of close-to-close movement.</p>
            </div>
            <div>
              <b>ATR · ₹{rupees(momentum.atr)}</b>
              <p>Average distance covered per bar, including gaps from the previous close. It measures size, not direction.</p>
            </div>
          </div> : <p>Need {period + 1 - (closed + 1)} more closed bars for RSI and ATR, including a starting close.</p>}
          <p>Compare 5 and 14 bars. How quickly does the simple moving average (SMA) follow a jump? Bands sit two standard deviations either side of that average.</p>
        </div>
      </div>
    </div>
  )
}
