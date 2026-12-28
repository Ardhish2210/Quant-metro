import { scaleLinear } from 'd3'
import Trace from '../../motion/Trace'
import { fmt } from './fields'

const colors = ['var(--accent)', 'var(--blue)', 'var(--orange)', 'var(--orange)']
type Series = [string, number[]]

export function Plot({ title, series, at, axis, bounds, marks }: {
  title: string
  series: Series[]
  at?: number
  axis: string
  bounds?: number[]
  marks?: number[]
}) {
  const data = series.flatMap(([, a]) => a)
  const x = scaleLinear([0, series[0][1].length - 1], [4, 356])
  const y = scaleLinear(bounds ?? [Math.min(...data), Math.max(...data)], [130, 8])
  return <figure>
    <figcaption>{title}</figcaption>
    <svg viewBox="0 0 360 140" role="img" aria-label={`${title}, ${axis}. Low ${fmt(Math.min(...data))}, high ${fmt(Math.max(...data))}`}>
      {y.ticks(4).map(t => <path key={t} d={`M4 ${y(t)}h352`} stroke={t === 0 ? 'currentColor' : 'var(--border)'}/>)}
      {series.map(([name, a], i) => <Trace key={`${name}-${a.length}`} points={a.map((v, j) => [x(j), y(v)])}
        stroke={colors[i]} strokeWidth={2} strokeDasharray={i ? i === 1 ? '7 3' : '2 3' : undefined}/>)}
      {at != null && <path d={`M${x(at)} 4v132`} stroke="currentColor" strokeDasharray="4 3"/>}
      {marks?.map(i => <circle key={i} cx={x(i)} cy={y(series[0][1][i])} r="4" fill="currentColor"/>)}
    </svg>
    <small>{axis} · scale {fmt(y.domain()[0])} to {fmt(y.domain()[1])}</small>
    <div className="il-key">{series.map(([name, a], i) => <span key={name}>
      <b style={{ color: colors[i] }}>{['━','┄','···','···'][i]}</b> {name} {fmt(a[at ?? a.length - 1])}
    </span>)}</div>
  </figure>
}

export function Bars({ rows }: { rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map(([, n]) => Math.abs(n)))
  const signed = rows.some(([, n]) => n < 0)
  const zero = signed ? 100 : 0
  return <figure>{rows.map(([name, n]) => {
    const w = Math.abs(n) / max * (200 - zero)
    return <div key={name}>{name} <b>{fmt(n)}</b>
      <svg viewBox="0 0 200 7" role="img" aria-label={`${name}: ${fmt(n)}`}>
        <rect width="200" height="6" fill="var(--border)"/>
        <rect className="il-bar" x={n < 0 ? zero - w : zero} width={w} height="6" fill={n < 0 ? 'var(--orange)' : 'var(--accent)'}/>
      </svg>
    </div>
  })}</figure>
}
