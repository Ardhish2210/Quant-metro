import { useEffect, type CSSProperties } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { line, scaleLinear } from 'd3'
import type { Scene } from '../../../content/model'
import { amount } from '../../motion/amount'
import Count from '../../motion/Count'
import { useStill } from '../../motion/still'
import Icon from '../Icon'

type Of<K extends Scene['kind']> = { scene: Extract<Scene, { kind: K }>; at: number }
const vars = (values: Record<string, string | number>) => values as CSSProperties
const pct = (value: number) => `${value}%`

function Flow({ scene, at }: Of<'flow'>) {
  const { nodes, loop, frames } = scene
  const count = nodes.length
  const columns = count === 4 ? 2 : Math.min(count, 3)
  const rows = count > 3 ? 2 : 1
  const spots = nodes.map((_, i) => {
    const row = i < columns ? 0 : 1
    const column = row ? columns - 1 - (i - columns) : i
    return { x: (column + .5) / columns * 100, y: (row + .5) / rows * 100 }
  })
  const here = frames[at].at
  const seen = new Set(frames.slice(0, at + 1).map(f => f.at))
  const first = spots[0], end = spots[count - 1]
  return <div className="sc-flow" data-rows={rows}>
    {spots.slice(1).map((b, i) => {
      const a = spots[i]
      return <i key={i} className="sc-rail" data-lit={(seen.has(i) && seen.has(i + 1)) || undefined}
        style={a.y === b.y ? { left: pct(Math.min(a.x, b.x)), width: pct(Math.abs(a.x - b.x)), top: pct(a.y) }
          : { left: pct(a.x), top: pct(a.y), height: pct(b.y - a.y) }} data-tall={a.y !== b.y || undefined} />
    })}
    {loop && <i className="sc-return" style={rows === 1
      ? { left: pct(first.x), right: pct(100 - end.x), top: pct(first.y), height: '38%' }
      : { left: pct(first.x), right: pct(100 - end.x), top: pct(first.y), bottom: pct(100 - end.y), borderRight: 0 }} />}
    {nodes.map((name, i) => <span key={name} className="sc-node" data-here={i === here || undefined}
      data-seen={seen.has(i) || undefined} style={{ left: pct(spots[i].x), top: pct(spots[i].y), width: pct(88 / columns) }}>
      {name}
    </span>)}
    <span className="sc-train" style={{ left: pct(spots[here].x), top: pct(spots[here].y) }}><Icon name="train" size={18} /></span>
  </div>
}

function Bars({ scene, at }: Of<'bars'>) {
  const all = scene.frames.flatMap(f => f.values)
  const top = Math.max(0, ...all)
  const span = top - Math.min(0, ...all) || 1
  const zero = top / span * 100
  return <div className="sc-bars">
    <div className="sc-plot">
      <i className="sc-zero" style={{ top: pct(zero) }} />
      {scene.frames[at].values.map((value, i) => {
        const size = Math.abs(value) / span * 100
        const from = value < 0 ? zero : zero - size
        return <div key={scene.labels[i]} className="sc-bar" data-down={value < 0 || undefined}>
          <i style={{ top: pct(from), height: pct(size) }} />
          <b style={{ top: pct(value < 0 ? from + size : from) }}><Count value={value} unit={scene.unit} /></b>
        </div>
      })}
    </div>
    <div className="sc-names">{scene.labels.map(name => <span key={name}>{name}</span>)}</div>
  </div>
}

function Line({ scene, at, started }: Of<'line'> & { started: boolean }) {
  const still = useStill()
  const { to, levels = [], marks = [] } = scene.frames[at]
  const size = scene.series[0][1].length
  const values = [...scene.series.flatMap(([, points]) => points), ...scene.frames.flatMap(f => (f.levels ?? []).map(([, v]) => v))]
  const low = Math.min(...values), high = Math.max(...values)
  const room = (high - low || 1) * .12
  const x = scaleLinear([0, size - 1], [1, 97])
  const y = scaleLinear([low - room, high + room], [100, 0])
  const head = useMotionValue(0)
  const target = started ? to - 1 : 0
  useEffect(() => {
    const distance = Math.abs(target - head.get()) / size
    const run = animate(head, target, { duration: still ? 0 : .5 + 1.7 * distance, ease: 'easeInOut' })
    return () => run.stop()
  }, [head, size, still, target])
  const lead = scene.series[0][1]
  const clip = useTransform(head, h => `inset(-10% ${99.2 - x(h)}% -10% -2%)`)
  const left = useTransform(head, h => pct(x(h)))
  const top = useTransform(head, h => {
    const i = Math.min(Math.floor(h), size - 2)
    return pct(y(lead[i] + (lead[i + 1] - lead[i]) * (h - i)))
  })
  const draw = line<number>((_, i) => x(i), v => y(v))
  const digits = high - low < 10 && !values.every(Number.isInteger) ? 1 : 0
  return <div className="sc-chart">
    <div className="sc-key">{scene.series.map(([name, points], i) => <span key={name} data-line={i}>
      <i />{name} <b><Count value={points[to - 1]} /></b>
    </span>)}</div>
    <div className="sc-area">
      {y.ticks(4).map(tick => <span key={tick} className="sc-tick" style={{ top: pct(y(tick)) }}>{amount(tick, '', digits)}</span>)}
      {levels.map(([name, value], i) => <span key={name} className="sc-level" style={{ top: pct(y(value)) }}
        data-near={levels.slice(0, i).some(([, other]) => Math.abs(y(other) - y(value)) < 12)
          || marks.some(([, point]) => x(point - 1) > 66 && Math.abs(y(lead[point - 1]) - y(value)) < 24) || undefined}>
        <b>{name} {amount(value)}</b></span>)}
      <motion.svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ clipPath: clip }} aria-hidden="true">
        {scene.series.map(([name, points], i) => <path key={name} d={draw(points)!} data-line={i} vectorEffect="non-scaling-stroke" />)}
      </motion.svg>
      {marks.map(([name, point]) => <span key={name + point} className="sc-mark" style={{ left: pct(x(point - 1)), top: pct(y(lead[point - 1])) }}><b>{name}</b></span>)}
      <motion.i className="sc-tip" style={{ left, top }} />
    </div>
  </div>
}

function Candle({ scene, at }: Of<'candle'>) {
  const { ticks } = scene
  const seen = ticks.slice(0, scene.frames[at].to)
  const [open, close] = [seen[0], seen[seen.length - 1]]
  const [high, low] = [Math.max(...seen), Math.min(...seen)]
  const [top, bottom] = [Math.max(...ticks), Math.min(...ticks)]
  const room = (top - bottom || 1) * .12
  const x = scaleLinear([0, ticks.length - 1], [2, 98])
  const y = scaleLinear([bottom - room, top + room], [100, 0])
  const draw = line<number>((_, i) => x(i), v => y(v))
  const place = { top: pct(y(high)), height: pct(y(low) - y(high)) }
  return <div className="sc-candle">
    <div className="sc-area">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={draw(ticks)!} className="sc-ghost" vectorEffect="non-scaling-stroke" />
        <path d={draw(seen)!} data-line="0" vectorEffect="non-scaling-stroke" />
      </svg>
      <i className="sc-tip" style={{ left: pct(x(seen.length - 1)), top: pct(y(close)) }} />
      <small>Price through the day</small>
    </div>
    <div className="sc-area sc-one" data-down={close < open || undefined}>
      <i className="sc-wick" style={place} />
      <i className="sc-body" style={{ top: pct(y(Math.max(open, close))), height: pct(Math.abs(y(open) - y(close))) }} />
      <b className="sc-high" style={{ top: pct(y(high)) }}>High <Count value={high} /></b>
      <b className="sc-low" style={{ top: pct(y(low)) }}>Low <Count value={low} /></b>
      <b className="sc-open" style={{ top: pct(y(open)) }}>Open <Count value={open} /></b>
      <b className="sc-close" style={{ top: pct(y(close)) }}>Close <Count value={close} /></b>
    </div>
  </div>
}

function Book({ scene, at }: Of<'book'>) {
  const frame = scene.frames[at], before = scene.frames[at - 1]
  const prices = [...frame.bids, ...frame.asks].map(([price]) => price)
  const digits = prices.every(Number.isInteger) ? 0 : 2
  const most = Math.max(1, ...scene.frames.flatMap(f => [...f.bids, ...f.asks].map(([, shares]) => shares)))
  const best = (side: typeof frame.bids, pick: (...n: number[]) => number) => {
    const open = side.filter(([, shares]) => shares > 0).map(([price]) => price)
    return open.length ? pick(...open) : undefined
  }
  const bid = best(frame.bids, Math.max), ask = best(frame.asks, Math.min)
  return <div className="sc-book">
    {(['bids', 'asks'] as const).map(side => <div key={side} className={`sc-${side}`}>
      <strong>{side === 'bids' ? 'Buyers' : 'Sellers'}</strong>
      {frame[side].map(([price, shares], i) => <div key={price} className="sc-order" data-empty={!shares || undefined}
        data-changed={before && before[side][i][1] !== shares ? at : undefined}>
        <i style={{ width: pct(Math.max(shares ? 6 : 0, shares / most * 100)) }} />
        <span>{amount(price, '₹', digits)}</span>
        <b><Count value={shares} /></b>
      </div>)}
    </div>)}
    <p>{bid === undefined ? 'No buyers left' : ask === undefined ? 'No sellers left' : <>Gap <b>{amount(ask - bid, '₹', digits)}</b></>}</p>
  </div>
}

function Dots({ scene, at }: Of<'dots'>) {
  const { counts } = scene.frames[at]
  const groups = scene.labels.length
  const total = counts.reduce((sum, n) => sum + n, 0)
  const columns = groups < 3 ? 10 : groups === 3 ? 7 : 5
  const rows = Math.max(5, ...scene.frames.flatMap(f => f.counts.map(n => Math.ceil(n / columns))))
  const homes = counts.flatMap((count, group) => Array.from({ length: count }, (_, slot) => ({ group, slot })))
  return <div className="sc-dots" style={vars({ '--rows': rows, '--wide': groups * (columns + 1) })}>
    <div className="sc-field">
      {Array.from({ length: total }, (_, i) => {
        const { group, slot } = homes[i]
        const across = slot % columns - (columns - 1) / 2
        return <i key={i} data-group={group} style={{
          left: `calc(${(group + .5) / groups * 100}% + var(--pitch) * ${across})`,
          bottom: `calc(var(--pitch) * ${Math.floor(slot / columns) + .5})`,
          transitionDelay: `${i * 5}ms`,
        }} />
      })}
    </div>
    <div className="sc-names">{scene.labels.map((name, i) => <span key={name} data-group={i}><b><Count value={counts[i]} /></b>{name}</span>)}</div>
  </div>
}

function Windows({ scene, at }: Of<'windows'>) {
  const { cells, frames } = scene
  const span = ([from, to]: [number, number]) => ({ left: pct(from / cells * 100), width: pct((to - from) / cells * 100) })
  return <div className="sc-windows">
    <div className="sc-key"><span data-window="learn"><i />Learn</span>
      {frames.some(f => f.gap) && <span data-window="gap"><i />Skip</span>}
      <span data-window="test"><i />Test</span></div>
    {frames.map((_, i) => {
      const show = frames[Math.min(i, at)]
      return <div key={i} className="sc-row" data-here={i === at || undefined} data-later={i > at || undefined}
        style={vars({ '--cells': cells })}>
        <i data-window="learn" style={span(show.train)} />
        {show.gap && <i data-window="gap" style={span(show.gap)} />}
        <i data-window="test" style={span(show.test)} />
      </div>
    })}
    <p>Earlier <span>→</span> Later</p>
  </div>
}

function Scatter({ scene, at }: Of<'scatter'>) {
  const still = useStill()
  const { show, line: fit } = scene.frames[at]
  const xs = scene.points.map(([x]) => x), ys = scene.points.map(([, y]) => y)
  const pad = (list: number[]) => {
    const [low, high] = [Math.min(...list), Math.max(...list)]
    const room = (high - low || 1) * .1
    return [low - room, high + room]
  }
  const x = scaleLinear(pad(xs), [0, 100]), y = scaleLinear(pad(ys), [100, 0])
  const [from, to] = x.domain()
  return <div className="sc-scatter">
    <span className="sc-y">{scene.y}</span>
    <div className="sc-area">
      {y.domain()[0] < 0 && y.domain()[1] > 0 && <i className="sc-zero" style={{ top: pct(y(0)) }} />}
      {from < 0 && to > 0 && <i className="sc-zero" data-tall style={{ left: pct(x(0)) }} />}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {fit && <motion.line x1="0" x2="100" data-line="0" vectorEffect="non-scaling-stroke"
          initial={{ y1: 50, y2: 50, opacity: 0 }} transition={{ duration: still ? 0 : .9 }}
          animate={{ y1: y(fit[0] + fit[1] * from), y2: y(fit[0] + fit[1] * to), opacity: 1 }} />}
      </svg>
      {scene.points.map(([a, b], i) => <i key={i} className="sc-point" data-off={i >= show || undefined}
        style={{ left: pct(x(a)), top: pct(y(b)), transitionDelay: `${i * 28}ms` }} />)}
    </div>
    <span className="sc-x">{scene.x} →</span>
  </div>
}

function Grid({ scene, at }: Of<'grid'>) {
  const { cells } = scene.frames[at], before = scene.frames[at - 1]?.cells
  const most = Math.max(...scene.frames.flatMap(f => f.cells.flat().map(Math.abs))) || 1
  return <div className="sc-grid">
    <table>
      <thead><tr><td />{scene.cols.map(name => <th key={name}>{name}</th>)}</tr></thead>
      <tbody>{scene.rows.map((name, r) => <tr key={name}>
        <th>{name}</th>
        {cells[r].map((value, c) => {
          const changed = before && before[r][c] !== value
          return <td key={c} style={vars({ '--heat': `${Math.round(Math.abs(value) / most * 42)}%` })}
            data-down={value < 0 || undefined}><span key={changed ? at : 'same'} className={changed ? 'sc-pop' : undefined}><Count value={value} /></span></td>
        })}
      </tr>)}</tbody>
    </table>
  </div>
}

export default function Stage({ scene, at, started }: { scene: Scene; at: number; started: boolean }) {
  switch (scene.kind) {
    case 'flow': return <Flow scene={scene} at={at} />
    case 'bars': return <Bars scene={scene} at={at} />
    case 'line': return <Line scene={scene} at={at} started={started} />
    case 'candle': return <Candle scene={scene} at={at} />
    case 'book': return <Book scene={scene} at={at} />
    case 'dots': return <Dots scene={scene} at={at} />
    case 'windows': return <Windows scene={scene} at={at} />
    case 'scatter': return <Scatter scene={scene} at={at} />
    case 'grid': return <Grid scene={scene} at={at} />
  }
}
