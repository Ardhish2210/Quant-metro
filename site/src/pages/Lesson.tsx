/// <reference types="mdx" />
import { use, useEffect, useRef, type CSSProperties, type MouseEvent } from 'react'
import { Link, useParams } from 'react-router'
import { lessonPath, lessons, lines, missionPath, pad, phaseNumber, phasePath, phases } from '../../content/course'
import { labNames, type Lesson as LessonData, type Phase as PhaseData } from '../../content/model'
import { quotes } from '../../content/reference'
import Spread from '../../content/lessons/spread.mdx'
import Lab from '../labs/Lab'
import PythonCell from '../components/PythonCell'
import Icon from '../components/Icon'
import { Checklist, Note, QuickCheck } from '../components/lesson/Practice'
import ReadingLine from '../components/lesson/ReadingLine'
import Steps from '../components/lesson/Steps'
import ScenePlayer from '../components/scene/Scene'
import Recap from '../components/video/Recap'
import { burst } from '../motion/burst'
import { reveal } from '../motion/reveal'
import { useStill } from '../motion/still'
import { mark, markMission, save, useProgress } from '../store/progress'
import { loadPhase } from './phases'
import 'katex/dist/katex.min.css'
import './lesson.css'

const lineStyle = (index: number) => ({ '--route': lines[index] } as CSSProperties)
const delay = (index: number) => ({ '--delay': `${index * 90}ms` } as CSSProperties)

function Missing() {
  return <div><h1>Stop not found</h1><Link to="/">Return to the course map</Link></div>
}

function Depth() {
  const deep = useProgress(s => s.data.deep)
  return <div className="teach-depth" role="group" aria-label="Explanation depth for all lessons">
    <button aria-pressed={!deep} onClick={() => save({ deep: false })}>Simple</button>
    <button aria-pressed={deep} onClick={() => save({ deep: true })}>Deeper</button>
  </div>
}

function Hero({ eyebrow, title, children }: { eyebrow: string; title: string; children: string }) {
  return <header className="teach-hero">
    <svg className="hero-line" viewBox="0 0 620 240" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <path pathLength="1" d="M-10 196H180L221 154H285L310 180H344L395 104H445L492 48H640" />
      {[[221, 154], [310, 180], [395, 104], [492, 48], [566, 48]].map(([x, y], i) => <rect key={x} x={x - 5} y={y - 5} width="10" height="10" style={delay(i + 3)} />)}
    </svg>
    <div className="eyebrow">{eyebrow}</div>
    <h1>{title}</h1>
    <p>{children}</p>
  </header>
}

function Guide({ lesson }: { lesson: LessonData }) {
  const still = useStill()
  return <aside className="teach-guide">
    <nav aria-label="In this lesson">
      <span className="eyebrow">Jump to</span>
      {[['steps', 'Step by step'], ['play', 'Lab'], ['numbers', 'Numbers'], ['check', 'Quick check'], ['recall', 'Say it back']]
        .map(([id, label]) => <button key={id} onClick={() => {
          const section = document.getElementById(id)
          section?.focus({ preventScroll: true })
          section?.scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
        }}>{label}</button>)}
    </nav>
    {lesson.words && <div>
      <h2>Words you’ll need</h2>
      <dl className="teach-words">
        {lesson.words.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}
      </dl>
    </div>}
  </aside>
}

function Source({ title }: { title: string }) {
  const quote = quotes.find(q => q.term === title)
  if (!quote) return null
  return <section ref={reveal} className="teach-section">
    <h2>From the source</h2>
    <figure className="teach-source">
      <blockquote cite={quote.url}>{quote.text}</blockquote>
      <figcaption><cite><a href={quote.url}>{quote.title}</a></cite> · {quote.author}<br />
        <a href={quote.licenceUrl}>{quote.licence}</a> · Accessed {quote.date}
      </figcaption>
    </figure>
  </section>
}

function Risk() {
  return <p className="teach-alert"><strong>No real money before Phase 6.</strong> Reaching this phase is not a green light.
    You can lose your entire stake. Stay on paper if any check is uncertain.</p>
}

function LessonBody({ lesson, route }: { lesson: LessonData; route: PhaseData }) {
  const { phase, id, reading } = lesson
  const index = route.lessons.indexOf(lesson)
  const next = route.lessons[index + 1]
  const deep = useProgress(s => s.data.deep)
  const done = useProgress(s => s.data.done.includes(id))
  const onward = useRef<HTMLAnchorElement>(null)
  useEffect(() => { save({ last: id }) }, [id])

  function finish(event: MouseEvent) {
    burst(event.currentTarget, 40)
    mark('done', id)
    onward.current?.focus({ preventScroll: true })
  }

  return <article className="teach" style={lineStyle(phase)}>
    <ReadingLine />
    <div className="teach-bar">
      <Link to={phasePath(phase)}>← Phase {phase} · {route.title}</Link>
      <Depth />
    </div>
    <Hero eyebrow={`Lesson ${pad(index + 1)} / ${pad(route.lessons.length)}${done ? ' · Complete' : ''}`} title={lesson.title}>{lesson.hook}</Hero>
    {phase === 6 && <Risk />}
    <div className="teach-intro">
      <section>
        {lesson.story && <div className="teach-story">
          <h2>Picture this</h2>
          <p>{lesson.story}</p>
        </div>}
        <h2>In plain words</h2>
        {lesson.explain.map(text => <p key={text}>{text}</p>)}
      </section>
      <Guide lesson={lesson} />
    </div>
    {lesson.scene && <ScenePlayer scene={lesson.scene} />}
    {lesson.steps && <section id="steps" tabIndex={-1} className="teach-steps">
      <h2>Step by step</h2>
      <Steps steps={lesson.steps} />
    </section>}
    <section ref={reveal} id="play" tabIndex={-1} className="panel teach-lab">
      <div className="eyebrow">Interactive lab</div>
      <h2>{labNames[lesson.lab]}</h2>
      <p className="teach-try"><strong>Try it:</strong> {lesson.tryIt}</p>
      <Lab id={lesson.lab} build={lesson.build} />
    </section>
    <div className="teach-read">
      <section ref={reveal} id="numbers" tabIndex={-1} className="teach-section">
        <h2>By the numbers</h2>
        <p className="teach-formula">{lesson.formula}</p>
        {lesson.formulaWords && <p><strong>In words:</strong> {lesson.formulaWords}</p>}
        {id === 'spread' && <Spread />}
        {lesson.walkthrough && <>
          <h3>Work it out</h3>
          <ol className="teach-walk">{lesson.walkthrough.map((line, i) => <li ref={reveal} key={line} style={delay(i)}>{line}</li>)}</ol>
        </>}
        <h3>{lesson.walkthrough ? 'One more example' : 'Worked example'}</h3>
        <p>{lesson.example}</p>
        <details className="teach-more" open={deep}>
          <summary>A deeper look</summary>
          {lesson.deeper.split('\n\n').map(text => <p key={text}>{text}</p>)}
        </details>
      </section>
      {lesson.realLife && <section ref={reveal} className="teach-section teach-life">
        <h2>Where you’ll meet this</h2>
        <p>{lesson.realLife}</p>
      </section>}
      {lesson.code && <section className="teach-section">
        <h2>Try it in Python</h2><PythonCell code={lesson.code} />
      </section>}
      <aside ref={reveal} className="teach-alert"><h2>Common trap</h2>{lesson.trap}</aside>
      <Source title={lesson.title} />
      {lesson.recap && <section ref={reveal} className="teach-recap">
        <h2>Remember this</h2>
        <ul>{lesson.recap.map((line, i) => <li ref={reveal} key={line} style={delay(i)}>{line}</li>)}</ul>
      </section>}
      <QuickCheck lesson={lesson} />
      <section id="recall" tabIndex={-1} className="teach-section">
        <h2>Say it back</h2>
        <Note id={id} prompt={lesson.recall} />
      </section>
      <details className="teach-details">
        <summary>Go deeper · Optional reading</summary>
        <a href={reading[1]}>{reading[0]}</a><p>{reading[2]}</p>
      </details>
      {!next && <Recap phase={phase} />}
      <div className="journey" data-done={done || undefined} aria-hidden="true">
        <b data-lit>{pad(index + 1)}</b><i /><b data-lit={done || undefined}>{next ? pad(index + 2) : '★'}</b>
        <span><Icon name="train" size={18} /></span>
      </div>
      <div className="teach-end">
        <div role="status">
          {done ? <strong>✓ Lesson complete · 10 points earned</strong> :
            <button className="primary" onClick={finish}>Finish lesson</button>}
        </div>
        <Link ref={onward} className={`action ${done ? 'primary' : ''}`} to={next ? lessonPath(next) : missionPath(phase)}>
          Next: {next ? next.title : 'Phase mission'} →
        </Link>
      </div>
      <Link to={phasePath(phase)}>All Phase {phase} lessons</Link>
    </div>
  </article>
}

export function Lesson() {
  const { id } = useParams()
  const stop = lessons.find(item => item.id === id)
  return stop ? <Open key={id} stop={stop.id} phase={stop.phase} /> : <Missing />
}

function Open({ stop, phase }: { stop: string; phase: number }) {
  const route = use(loadPhase(phase))
  return <LessonBody lesson={route.lessons.find(item => item.id === stop)!} route={route} />
}

const readiness = [
  'I can show my paper journal, rule adherence and results after costs.',
  'Losing the whole budget would not affect essential spending or savings.',
  'I have written loss limits and have practised shutting down without borrowing.',
]

export function Phase() {
  const index = phaseNumber(useParams().id)
  return phases[index] ? <PhaseBody key={index} index={index} /> : <Missing />
}

function PhaseBody({ index }: { index: number }) {
  const phase = use(loadPhase(index))
  const { done, passed, missions, last } = useProgress(s => s.data)
  const remaining = phase.lessons.filter(l => !done.includes(l.id))
  const next = remaining.find(l => l.id === last) ?? remaining[0]
  const total = phase.lessons.length
  const completed = total - remaining.length
  return <article className="teach teach-route" style={lineStyle(index)}>
    <Link to="/">← Course map</Link>
    <Hero eyebrow={`Phase ${index} · Suggested duration: ${phase.duration}`} title={phase.title}>{phase.summary}</Hero>
    {index === 6 && <section>
      <h2>Readiness checklist</h2><Risk /><Checklist items={readiness} />
    </section>}
    <div className="teach-bar">
      <div>
        <h2>Lessons</h2>
        <label>{completed} of {total} complete
          <progress max={total} value={completed} />
        </label>
      </div>
      <Link className="action primary" to={next ? lessonPath(next) : missionPath(index)}>
        {next ? `${completed || last === next.id ? 'Continue' : 'Start'} lesson ${phase.lessons.indexOf(next) + 1}` : 'Open mission'} →
      </Link>
    </div>
    <ol className="teach-stops">
      {phase.lessons.map((lesson, i) => <li ref={reveal} key={lesson.id}>
        <Link to={lessonPath(lesson)} data-done={done.includes(lesson.id) || undefined} data-next={lesson === next || undefined}>
          <span>{done.includes(lesson.id) ? <Icon name="check" size={18} /> : pad(i + 1)}</span>
          <div><strong>{lesson.title}</strong>
            <small>{labNames[lesson.lab]}{passed.includes(lesson.id) && ' · Check passed'}</small>
          </div>
          <small>{done.includes(lesson.id) ? '✓ Complete' : lesson === next ? 'Up next →' : 'Open →'}</small>
        </Link>
      </li>)}
    </ol>
    <section className="panel">
      <h2>Phase mission{missions.includes(index) && ' · Complete'}</h2>
      <p>{phase.mission.task}</p><Link to={missionPath(index)}>Open mission →</Link>
    </section>
    <Recap phase={index} />
  </article>
}

export function Mission() {
  const index = phaseNumber(useParams().id)
  return phases[index] ? <MissionBody key={index} index={index} /> : <Missing />
}

function MissionBody({ index }: { index: number }) {
  const phase = use(loadPhase(index))
  const done = useProgress(s => s.data.missions.includes(index))
  const next = phases[index + 1]
  return <article className="teach teach-read" style={lineStyle(index)}>
    <Link to={phasePath(index)}>← Phase {index} lessons</Link>
    <Hero eyebrow={`Phase ${index} mission`} title={phase.title}>{phase.mission.task}</Hero>
    {index === 6 && <Risk />}
    <Note id={`mission-${index}`} prompt="Your mission answer" />
    <details className="teach-details">
      <summary>Review your work · Checklist and model answer</summary>
      <Checklist items={phase.mission.checklist} />
      <h2>Model answer</h2>
      {phase.mission.model.split('\n\n').map(text => <p key={text}>{text}</p>)}
    </details>
    <Recap phase={index} />
    <div className="teach-end">
      <div role="status">
        {done ? <strong>✓ Mission complete · 20 points earned</strong> :
          <button className="primary" onClick={event => { burst(event.currentTarget, 60); markMission(index) }}>Finish mission</button>}
      </div>
      <Link className="action" to={next ? phasePath(index + 1) : '/'}>
        {next ? `Next: Phase ${index + 1} · ${next.title}` : 'Back to course map'} →
      </Link>
    </div>
  </article>
}
