import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { animate, motion, useInView } from 'motion/react'
import { lessonPath, lineNames, lines, pad, phases } from '../../../content/course'
import type { Stop } from '../../../content/model'
import { useStill } from '../../motion/still'
import type { Progress } from '../../store/progress'
import Icon from '../Icon'

// Geometry is in the same coordinate system as the base map.
const paths: [number, number, string][] = [
  [98, 103, 'H205 Q214 103 222 95 L242 75 Q250 67 261 67 H352'],
  [352, 67, 'H474 Q485 67 494 76 L526 108 Q534 116 546 116 H608'],
  [608, 116, 'H689 Q702 116 710 124 L749 163 Q760 174 760 187 V202 Q760 220 742 220 H704'],
  [704, 220, 'H583 Q563 220 551 208 L542 199 Q533 190 522 190 H452'],
  [452, 190, 'H370 Q359 190 351 198 L327 222 Q317 232 303 232 H192'],
  [192, 232, 'H90 Q78 232 69 241 L48 262 Q39 271 39 284 V299 Q39 308 48 317 L64 333 Q73 342 86 342 H119'],
  [119, 342, 'H221 Q233 342 242 333 L257 318 Q266 309 279 309 H387'],
  [387, 309, 'H488 Q503 309 512 318 L531 337 Q542 348 556 348 H650'],
  [650, 348, 'H745 Q759 348 768 339 L803 304'],
]
const pos = (x: number, y: number) => ({ left: `${x / 8.4}%`, top: `${y / 4.25}%` })
const lineStyle = (i: number) => ({ '--line': lines[i] } as CSSProperties)
const delay = (seconds: number) => ({ '--delay': `${seconds}s` } as CSSProperties)
const stationAt = (track: SVGPathElement, index: number, count: number) => 27 + index * (track.getTotalLength() - 54) / (count - 1)

// Remembered between visits, so the map draws itself once and the train sets off from where it last stood.
let drawn = false
let parked: { phase: number; at: number } | undefined

type Tip = { x: number; y: number; title: string }

function Segment({ index, progress, selected, fresh, entered, hover }: {
  index: number; progress: Progress; selected: boolean; fresh: boolean; entered: boolean; hover: (tip?: Tip) => void
}) {
  const ref = useRef<SVGPathElement>(null)
  const [points, setPoints] = useState<{ x: number; y: number }[]>([])
  const [x, y, path] = paths[index]
  const route = phases[index]
  const d = `M${x} ${y} ${path}`
  useLayoutEffect(() => {
    const track = ref.current!
    setPoints(route.lessons.map((_, i) => track.getPointAtLength(stationAt(track, i, route.lessons.length))))
  }, [route])
  return <g style={lineStyle(index)}>
    <path ref={ref} d={d} fill="none" stroke="none" data-track={index} />
    <path d={d} className="track-glow" fill="none" stroke="var(--line)" />
    <motion.path d={d} className="track-line" fill="none" stroke="var(--line)" strokeWidth={selected ? 5 : 3.5} strokeLinecap="round"
      initial={fresh ? { pathLength: 0 } : false} animate={{ pathLength: fresh && !entered ? 0 : 1 }}
      transition={{ duration: fresh ? .55 : 0, delay: fresh && entered ? .15 + index * .14 : 0, ease: 'easeInOut' }} />
    {selected && <path d={d} className="track-signal" />}
    {points.map((pt, i) => {
      const lesson = route.lessons[i]
      return <Link key={lesson.id} to={lessonPath(lesson)} className="track-stop" tabIndex={-1}
        style={delay(index * .14 + i * .035)} onPointerEnter={() => hover({ ...pt, title: lesson.title })} onPointerLeave={() => hover()}>
        <circle className="hit" cx={pt.x} cy={pt.y} r={9} />
        <circle cx={pt.x} cy={pt.y} r={index === 8 ? 2.5 : 3.8} stroke="var(--line)" strokeWidth="1.4"
          fill={progress.done.includes(lesson.id) ? 'var(--line)' : 'var(--map-surface)'} />
      </Link>
    })}
  </g>
}

function Train({ next }: { next: Stop }) {
  const still = useStill()
  const node = useRef<HTMLDivElement>(null)
  const { phase } = next
  const index = phases[phase].lessons.indexOf(next)
  useEffect(() => {
    const el = node.current!
    const track = el.parentElement!.querySelector<SVGPathElement>(`[data-track="${phase}"]`)!
    const goal = stationAt(track, index, phases[phase].lessons.length)
    const place = (at: number) => {
      const point = track.getPointAtLength(at)
      Object.assign(el.style, pos(point.x, point.y))
      parked = { phase, at }
    }
    const from = parked?.phase === phase ? parked.at : 0
    if (still || from === goal) return place(goal)
    place(from)
    const run = animate(from, goal, { duration: .7 + Math.abs(goal - from) / 260, delay: .5, ease: 'easeInOut', onUpdate: place })
    return () => run.stop()
  }, [phase, index, still])
  return <div ref={node} className="metro-train" data-first={index === 0 || undefined} style={lineStyle(phase)}>
    <Link to={lessonPath(next)} aria-label={`Current lesson: ${next.title}`} title={`Current lesson: ${next.title}`}>
      <Icon name="train" size={17} /></Link>
  </div>
}

type Props = { selected: number; select: (i: number) => void; next: Stop; progress: Progress }
export default function Metro({ selected, select, next, progress }: Props) {
  const still = useStill()
  const [zoom, setZoom] = useState(1)
  const [tip, setTip] = useState<Tip>()
  const [fresh] = useState(!drawn && !still)
  const viewport = useRef<HTMLDivElement>(null)
  const entered = useInView(viewport, { once: true, amount: .2 })
  const visible = useInView(viewport)
  useEffect(() => { if (entered) drawn = true }, [entered])
  function resize(value: number) {
    setZoom(value)
    requestAnimationFrame(() => {
      const el = viewport.current!
      el.scrollLeft = el.scrollWidth * paths[selected][0] / 840 - el.clientWidth / 2
      el.scrollTop = el.scrollHeight * paths[selected][1] / 425 - el.clientHeight / 2
    })
  }
  return <section className="metro" aria-label="Interactive course map" data-away={visible ? undefined : ''}>
    <div className="metro-cap"><span>Network overview</span><span>{phases.length} lines</span></div>
    <div className="metro-window" ref={viewport}>
      <div className={`metro-world ${fresh && !still && entered ? 'fresh' : ''}`} style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}>
        <svg viewBox="0 0 840 425" preserveAspectRatio="none" className="tracks" aria-hidden="true">
          <defs>
            <pattern id="blocks" width="56" height="56" patternUnits="userSpaceOnUse">
              <path d="M0 56V0H56" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </pattern>
            <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r=".92" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="840" height="425" fill="url(#blocks)" opacity=".14" />
          <path d="M-20 172L146 172Q167 172 184 188L270 274Q285 289 306 289H435Q464 289 487 266L704 49Q728 25 750 25H855"
            fill="none" stroke="var(--cyan)" opacity=".06" strokeWidth="26" />
          <path d="M583 166V92Q583 75 567 59L495-13 M476 274L614 412Q631 429 657 429"
            fill="none" stroke="var(--violet)" opacity=".09" strokeWidth="9" />
          <rect width="840" height="425" fill="url(#dots)" opacity=".19" />
          {phases.map((p, i) => <Segment key={p.title} index={i} progress={progress} selected={selected === i}
            fresh={fresh && !still} entered={entered} hover={setTip} />)}
          <path d="M796 297l14 14" stroke={lines[8]} strokeWidth="6" strokeLinecap="round" />
        </svg>
        {paths.map(([cx, cy], i) => <button key={i} className="map-node" aria-pressed={i === selected}
          style={{ ...pos(cx, cy), ...lineStyle(i), ...delay(.1 + i * .14) }}
          onClick={() => select(i)}>
          <span aria-hidden="true">{progress.missions.includes(i) ? <Icon name="check" size={19} /> : pad(i)}</span>
          <strong><span className="sr-only">Phase {i}: </span>{lineNames[i]}</strong>
        </button>)}
        <Train next={next} />
        {tip && <span className="map-tip" aria-hidden="true" style={pos(tip.x, tip.y)} data-under={tip.y < 60 || undefined}
          data-edge={tip.x < 130 ? 'left' : tip.x > 700 ? 'right' : undefined}>{tip.title}</span>}
      </div>
    </div>
    <div className="map-tools">
      <span><Icon name="train" size={16} />You are here</span><span><i />Lesson</span><span><i className="filled" />Completed</span>
      <div>
        <button disabled={zoom <= 1} onClick={() => resize(zoom - .5)} aria-label="Zoom out">−</button>
        <button disabled={zoom >= 2.5} onClick={() => resize(zoom + .5)} aria-label="Zoom in">+</button>
        <button onClick={() => resize(1)} aria-label="Fit course map"><Icon name="expand" size={17} /></button>
      </div>
    </div>
  </section>
}
