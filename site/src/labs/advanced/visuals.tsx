import { scaleLinear } from 'd3'
import Trace from '../../motion/Trace'
import { fmt } from './models'

export function Range({ label, value, set, min, max, step = 1, unit = '', disabled }: {
  label: string; value: number; set: (n: number) => void; min: number; max: number
  step?: number; unit?: string; disabled?: boolean
}) {
  return <label>
    <span>{label} <b>{value}{unit}</b></span>
    <input aria-label={label} type="range" min={min} max={max} step={step} disabled={disabled}
      value={value} aria-valuetext={`${value}${unit}`} onChange={e => set(e.target.valueAsNumber)} />
  </label>
}

export function Stats({ data }: { data: Record<string, string | number> }) {
  return <dl aria-live="polite">{Object.entries(data).map(([key, value]) =>
    <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
}

export function Plot({ title, lines, index, xValues, start = 1 }: {
  title: string; lines: Record<string, number[]>; index?: number; xValues?: number[]; start?: number
}) {
  const entries = Object.entries(lines)
  const values = Object.values(lines).flat()
  const low = Math.min(...values), high = Math.max(...values)
  const y = scaleLinear([low, high], [117, 12])
  const n = entries[0][1].length
  const x = scaleLinear(xValues ? [Math.min(...xValues), Math.max(...xValues)] : [0, n - 1], [58, 309])
  const at = index ?? n - 1
  const px = (i: number) => x(xValues?.[i] ?? i)
  return <figure>
    <figcaption>{title}</figcaption>
    <svg viewBox="0 0 320 150" role="img" aria-label={`${title}, range ${fmt(low)} to ${fmt(high)}`}>
      {x.ticks(4).filter(t => xValues || Number.isInteger(t)).map(t =>
        <text key={t} x={x(t)} y="140" textAnchor={x(t) > 297 ? 'end' : 'middle'}>{xValues ? t : t + start}</text>)}
      {y.ticks(3).map(t => <g key={t}>
        <text x="51" y={y(t) + 4} textAnchor="end">{+fmt(t)}</text>
        <path d={`M58 ${y(t)}H309`} stroke="var(--border)" />
      </g>)}
      {index !== undefined && <path d={`M${px(at)} 8v114`} stroke="var(--muted)" strokeDasharray="2 3" />}
      {entries.map(([name, data], i) => <g key={name} color={i ? 'var(--blue)' : 'var(--accent)'}>
        <Trace key={data.length} points={data.map((v, j) => [px(j), y(v)])} stroke="currentColor" strokeWidth="2" strokeDasharray={i ? '5 3' : undefined} />
        <circle className="adv-dot" cx={px(at)} cy={y(data[at])} r="3.5" fill="currentColor" />
      </g>)}
    </svg>
    <div className="adv-key">{entries.map(([name, data]) =>
      <span key={name}>{name} <b>{+fmt(data[at], 3)}</b></span>)}</div>
  </figure>
}
