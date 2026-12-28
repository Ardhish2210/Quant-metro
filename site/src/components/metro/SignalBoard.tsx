import { useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useInView } from 'motion/react'
import { amount } from '../../motion/amount'

const examples = [
  {
    name: 'Trend', title: 'Follow the direction', tone: 'var(--cyan)', unit: '₹',
    values: [100, 103, 102, 106, 105, 111, 108, 109, 115, 113, 118, 117, 121, 119, 124, 122, 128, 127, 131, 130, 134, 133, 138, 142],
    note: 'Higher highs and higher lows can show an uptrend.',
  },
  {
    name: 'Rebound', title: 'Watch a price recover', tone: 'var(--violet)', unit: '₹',
    values: [100, 102, 103, 101, 105, 104, 100, 94, 97, 90, 92, 87, 90, 91, 94, 93, 98, 96, 101, 99, 102, 104, 101, 103],
    note: 'A rebound can bring a price back toward its usual range.',
  },
  {
    name: 'Drawdown', title: 'Measure the fall', tone: 'var(--copper)', unit: '',
    values: [100, 103, 109, 107, 114, 118, 116, 121, 116, 111, 113, 109, 101, 105, 99, 97, 102, 99, 103, 106, 109, 107, 110, 108],
    note: 'Drawdown measures how far an account has fallen from its peak.',
  },
]

const left = 5, right = 411, top = 12, bottom = 165
const percent = (n: number) => `${n > 0 ? '+' : ''}${amount(n, '%', 1)}`

export default function SignalBoard() {
  const [mode, setMode] = useState(0)
  const [at, setAt] = useState(examples[0].values.length - 1)
  const board = useRef<HTMLDivElement>(null)
  const visible = useInView(board)
  const gradient = useId()
  const example = examples[mode]
  const { values, unit } = example
  const current = values[at]
  const peak = Math.max(...values.slice(0, at + 1))
  const low = Math.floor(Math.min(...values) / 5) * 5 - 5
  const high = Math.ceil(Math.max(...values) / 5) * 5 + 5
  const x = (n: number) => left + n * (right - left) / (values.length - 1)
  const y = (v: number) => top + (high - v) * (bottom - top) / (high - low)
  const path = values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
  const currentLabel = amount(current, unit)
  const distance = mode === 2 ? (current / peak - 1) * 100 : (current / values[0] - 1) * 100

  function inspect(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType === 'touch') return
    const box = event.currentTarget.getBoundingClientRect()
    const point = (event.clientX - box.left) * 416 / box.width
    const index = Math.round((point - left) / (right - left) * (values.length - 1))
    setAt(Math.min(values.length - 1, Math.max(0, index)))
  }

  return <div ref={board} className="board-art signal-board" data-away={visible ? undefined : ''}
    style={{ '--trace-tone': example.tone } as CSSProperties}>
    <div className="signal-cap">
      <span className="signal-status"><i aria-hidden="true" /> Signal preview</span>
      <span>Simulated data</span>
    </div>
    <div className="signal-readout">
      <div>
        <p>{example.title}</p>
        <strong>{currentLabel}</strong>
      </div>
      <div className="signal-change">
        <b>{percent(distance)}</b>
        <small>{mode === 2 ? 'from peak' : 'from start'}</small>
      </div>
    </div>
    <div className="signal-plot">
      <svg viewBox="0 0 416 174" preserveAspectRatio="none" onPointerMove={inspect}
        role="img" aria-label={`${example.name} example, point ${at + 1} of ${values.length}, value ${currentLabel}`}>
        <defs>
          <linearGradient id={gradient} x2="0" y2="1">
            <stop stopColor="var(--trace-tone)" stopOpacity=".25" />
            <stop offset="1" stopColor="var(--trace-tone)" stopOpacity=".01" />
          </linearGradient>
        </defs>
        <g key={mode} className="signal-series">
          <path d={`${path} L${right},${bottom} H${left} Z`} fill={`url(#${gradient})`} />
          <path className="signal-path" d={path} pathLength={1} vectorEffect="non-scaling-stroke" />
        </g>
        <line x1={x(at)} x2={x(at)} y1={top} y2={bottom} className="signal-guide" vectorEffect="non-scaling-stroke" />
        <circle cx={x(at)} cy={y(current)} r="9" className="signal-ring" />
        <circle cx={x(at)} cy={y(current)} r="4.3" className="signal-point" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
    <label className="signal-scrub">
      <span>Point {String(at + 1).padStart(2, '0')} / {values.length}</span>
      <input type="range" min={0} max={values.length - 1} value={at} aria-label="Inspect data point"
        aria-valuetext={`Point ${at + 1}, value ${currentLabel}`} onChange={event => setAt(event.currentTarget.valueAsNumber)} />
    </label>
    <div className="signal-modes" role="group" aria-label="Chart examples">
      {examples.map(({ name }, i) => <button key={name} type="button" aria-pressed={i === mode}
        onClick={() => { setMode(i); setAt(examples[i].values.length - 1) }}>{name}</button>)}
    </div>
    <p className="signal-note">{example.note}</p>
  </div>
}
