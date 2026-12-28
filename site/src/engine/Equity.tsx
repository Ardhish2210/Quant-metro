import { useMemo, useState } from 'react'
import type { Result } from './run'

export default function Equity({ result, label }: { result: Result; label: string }) {
  const { equity, hold, split } = result
  const end = equity.length - 1
  const [cursor, setCursor] = useState(end)
  const index = Math.min(cursor, end)
  const plot = useMemo(() => {
    const top = Math.max(100, ...equity, ...hold)
    const bottom = Math.min(100, ...equity, ...hold)
    const y = (v: number) => 190 - 180 * (v - bottom) / (top - bottom || 1)
    const path = (series: number[]) => series.map((v, i) =>
      `${i ? 'L' : 'M'}${(500 * i / end).toFixed(2)},${y(v).toFixed(2)}`).join('')
    return { top, bottom, strategy: path(equity), benchmark: path(hold) }
  }, [end, equity, hold])
  const point = `Day ${index + 1} · Strategy ${equity[index].toFixed(2)} · Hold ${hold[index].toFixed(2)}`
  return <figure className="bt-chart">
    <figcaption>
      <strong>Growth of 100</strong> · {label}
      <div className="muted">Day 1 to {end + 1} · The shaded part is the out-of-sample period. It starts on day {split + 1}.</div>
    </figcaption>
    <div className="bt-plot">
      <div><span>{plot.top.toFixed(1)}</span><span>{plot.bottom.toFixed(1)}</span></div>
      <svg viewBox="0 0 500 200" preserveAspectRatio="none" role="img"
        aria-label={`Final value: strategy ${equity[end].toFixed(2)}, buy and hold ${hold[end].toFixed(2)}. Use the day slider to inspect values.`}
        onPointerMove={e => {
          const rect = e.currentTarget.getBoundingClientRect()
          setCursor(Math.round(end * Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))))
        }}>
        <rect x={500 * split / end} width={500 * (1 - split / end)} height="200" fill="var(--blue)" opacity=".12" />
        <path key={plot.benchmark} className="trace" d={plot.benchmark} stroke="var(--blue)" strokeDasharray="5 4" />
        <path key={plot.strategy} className="trace" d={plot.strategy} stroke="var(--accent)" />
        <line x1={500 * index / end} x2={500 * index / end} y2="200" stroke="var(--text)" />
      </svg>
    </div>
    <input type="range" min={0} max={end} value={index} aria-label="Inspect equity by day"
      aria-valuetext={point} onChange={e => setCursor(+e.target.value)} />
    <div className="bt-key">Day {index + 1}
      <span>Strategy {equity[index].toFixed(2)}</span>
      <span>Hold {hold[index].toFixed(2)}</span>
    </div>
  </figure>
}
