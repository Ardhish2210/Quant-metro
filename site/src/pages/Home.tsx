import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import Count from '../motion/Count'
import { current, useProgress } from '../store/progress'
import { lessonPath, lessons, lineNames, lines, missionPath, pad, phasePath, phases } from '../../content/course'
import { labNames } from '../../content/model'
import Icon from '../components/Icon'
import Metro from '../components/metro/Metro'
import SignalBoard from '../components/metro/SignalBoard'
import { reveal } from '../motion/reveal'
import './roadmap.css'

function Banner() {
  const data = useProgress(s => s.data)
  const next = current(data)
  const complete = data.done.length === lessons.length
  const percent = Math.round(100 * data.done.length / lessons.length)
  return <section className="boarding">
    <div className="boarding-copy">
      <div className="eyebrow"><Icon name="roadmap" size={16} /> The quant trading roadmap</div>
      <h1>Learn the logic<br />behind <span>the trade.</span></h1>
      <p>Start with how markets work. Then build, test and refine your own trading rules with pretend money.</p>
      <div className="row board-actions">
        <Link to={complete ? '/progress' : lessonPath(next)} className="action primary">
          {complete ? 'Review progress' : data.last || data.done.length ? 'Continue learning' : 'Start learning'} <Icon name="next" />
        </Link>
        <Link to="/labs" className="action board-secondary">Explore labs <Icon name="lab" size={17} /></Link>
      </div>
    </div>
    <SignalBoard />
    <div className="journey-facts">
      <div><Icon name="layers" size={19} /><div><strong><Count from={0} value={phases.length} /></strong><span>Course phases</span></div></div>
      <div><Icon name="book" size={19} /><div><strong><Count from={0} value={lessons.length} /></strong><span>Lessons</span></div></div>
      <div><Icon name="lab" size={19} /><div><strong><Count from={0} value={Object.keys(labNames).length} /></strong><span>Interactive labs</span></div></div>
      <Link to="/progress" className="course-meter">
        <span>Course progress <b>{percent}%</b></span>
        <progress value={data.done.length} max={lessons.length} aria-label={`${data.done.length} lessons complete`} />
      </Link>
    </div>
  </section>
}

const order = (i: number) => ({ '--i': i } as CSSProperties)

function PhasePanel({ index, full = false }: { index: number; full?: boolean }) {
  const data = useProgress(s => s.data)
  const phase = phases[index]
  const next = current(data)
  const selected = next.phase === index
  const count = phase.lessons.filter(l => data.done.includes(l.id)).length
  const active = selected ? next : phase.lessons.find(l => !data.done.includes(l.id))
  const start = full || !active ? 0 : Math.min(phase.lessons.indexOf(active), phase.lessons.length - 4)
  return <section key={index} className={`phase-panel phase-swap ${full ? 'phase-full' : ''}`} style={{ '--line': lines[index] } as CSSProperties}>
    <header>
      <div className="phase-meta">
        <span className="phase-tag">Phase {pad(index)}</span>
        <span><Icon name="clock" size={15} /> {phase.duration}</span>
      </div>
      <h3><Link to={phasePath(index)}>{phase.title}</Link></h3>
      <div className="phase-count">
        <span>{count} of {phase.lessons.length} lessons complete</span>
        <span>{Math.round(count / phase.lessons.length * 100)}%</span>
      </div>
      <div className="phase-strip" aria-hidden="true">
        {phase.lessons.map((l, i) => <span key={l.id} style={order(i)} className={data.done.includes(l.id) ? 'done' : ''} />)}
      </div>
    </header>
    <ol>{phase.lessons.slice(start, full ? undefined : start + 4).map((l, i) =>
      <li key={l.id} style={order(i)} className={data.done.includes(l.id) ? 'done' : active === l ? 'up-next' : ''}>
        <Link to={lessonPath(l)}>
          <span className="stop-id">{data.done.includes(l.id) ? <Icon name="check" size={14} /> : pad(i + start + 1)}</span>
          <span>{l.title}</span>
          {active === l && <Icon name="play" size={15} />}
        </Link>
      </li>)}</ol>
    <Link className="all-lessons" to={full ? missionPath(index) : phasePath(index)}>
      {full ? data.missions.includes(index) ? 'Review mission' : 'Open phase mission' : `View all ${phase.lessons.length} lessons`} <Icon name="next" size={17} />
    </Link>
  </section>
}

function RouteList({ selected, select, full }: { selected: number; select: (index: number) => void; full: boolean }) {
  const done = useProgress(s => s.data.done)
  return <div className="course-list">
    {phases.map((phase, i) => <div key={phase.title} style={{ '--line': lines[i] } as CSSProperties}>
      <button aria-expanded={i === selected} onClick={event => {
        const top = event.currentTarget.getBoundingClientRect().top
        select(selected === i ? -1 : i)
        if (i > selected && selected !== -1 && top < window.innerHeight) {
          const node = event.currentTarget
          requestAnimationFrame(() => node.scrollIntoView({ block: 'nearest' }))
        }
      }}>
        <b>{pad(i)}</b><strong>{lineNames[i]}</strong>
        <small>{phase.lessons.filter(l => done.includes(l.id)).length}/{phase.lessons.length}</small>
        <Icon name="down" size={18} />
      </button>
      {selected === i && <PhasePanel index={i} full={full} />}
    </div>)}
  </div>
}

export default function Home() {
  const data = useProgress(s => s.data)
  const next = current(data)
  const [selected, select] = useState(next.phase)
  const [list, setList] = useState(false)
  const index = selected < 0 ? next.phase : selected
  return <div className="roadmap-dashboard">
    <Banner />
    <div className="map-heading">
      <div><span className="eyebrow">01 / Plan your route</span><h2>Course map</h2></div>
      <div className="view-toggle" role="group" aria-label="Roadmap view">
        <button aria-pressed={!list} onClick={() => { setList(false); select(index) }}><Icon name="roadmap" size={17} />Map</button>
        <button aria-pressed={list} onClick={() => { setList(true); select(index) }}><Icon name="list" size={17} />List</button>
      </div>
    </div>
    {list ? <RouteList full selected={selected} select={select} /> : <>
      <div className="metro-layout">
        <Metro selected={index} select={select} next={next} progress={data} />
        <div aria-live="polite"><PhasePanel index={index} /></div>
      </div>
      <div className="mobile-line"><RouteList full={false} selected={selected} select={select} /></div>
    </>}
    <div ref={reveal} className="practice-links">
      <Link to="/labs/simulator" className="practice-link">
        <Icon name="lab" size={26} />
        <div><span className="eyebrow">Paper trading simulator</span><h2>Trade in a moving market</h2><p>Watch simulated quotes change, place practice orders and review your results.</p></div>
        <Icon name="next" size={21} />
      </Link>
      <Link to="/strategies" className="practice-link">
        <Icon name="layers" size={26} />
        <div><span className="eyebrow">Strategy library</span><h2>Put a rule to the test</h2><p>Compare trading ideas and see where each one fails.</p></div>
        <Icon name="next" size={21} />
      </Link>
    </div>
  </div>
}
